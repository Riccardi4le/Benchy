const express = require('express');
const router = express.Router();
const Bench = require('../models/Bench');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/benches
// @desc    Ottieni tutte le panchine (con filtri opzionali)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { tags, search, lat, lng, radius, page = 1, limit = 20 } = req.query;
    const query = {};

    // Filtro per tag
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    // Ricerca testuale
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    // Filtro geografico (near)
    if (lat && lng && radius) {
      query.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000, // km -> metri
        },
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const benches = await Bench.find(query)
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Bench.countDocuments(query);

    res.json({
      success: true,
      count: benches.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      benches,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/benches/map
// @desc    Ottieni panchine per la mappa (solo coordinate + info base)
// @access  Public
router.get('/map', async (req, res) => {
  try {
    const benches = await Bench.find({})
      .select('title location photos likesCount tags')
      .populate('author', 'username');

    res.json({ success: true, benches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/benches/:id
// @desc    Ottieni una panchina per ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const bench = await Bench.findById(req.params.id).populate('author', 'username avatar');

    if (!bench) {
      return res.status(404).json({ success: false, message: 'Panchina non trovata' });
    }

    res.json({ success: true, bench });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/benches
// @desc    Aggiungi una nuova panchina
// @access  Private
router.post('/', protect, upload.array('photos', 5), async (req, res) => {
  try {
    const { title, description, latitude, longitude, address, tags } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'Le coordinate sono obbligatorie' });
    }

    // Gestisci le foto caricate su Cloudinary
    const photos = req.files
      ? req.files.map((file) => ({
          url: file.path,
          publicId: file.filename,
        }))
      : [];

    const bench = await Bench.create({
      title,
      description,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      },
      address: address || '',
      photos,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',')) : [],
      author: req.user._id,
    });

    await bench.populate('author', 'username avatar');

    res.status(201).json({ success: true, bench });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/benches/:id
// @desc    Modifica una panchina
// @access  Private (solo autore)
router.put('/:id', protect, async (req, res) => {
  try {
    const bench = await Bench.findById(req.params.id);
    if (!bench) return res.status(404).json({ success: false, message: 'Panchina non trovata' });

    if (bench.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorizzato' });
    }

    const { title, description, address, tags } = req.body;
    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (address !== undefined) updateData.address = address;
    if (tags) updateData.tags = Array.isArray(tags) ? tags : tags.split(',');

    const updatedBench = await Bench.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('author', 'username avatar');

    res.json({ success: true, bench: updatedBench });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/benches/:id
// @desc    Elimina una panchina
// @access  Private (solo autore)
router.delete('/:id', protect, async (req, res) => {
  try {
    const bench = await Bench.findById(req.params.id);
    if (!bench) return res.status(404).json({ success: false, message: 'Panchina non trovata' });

    if (bench.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorizzato' });
    }

    await bench.deleteOne();
    res.json({ success: true, message: 'Panchina eliminata' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/benches/:id/like
// @desc    Metti/togli like a una panchina
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const bench = await Bench.findById(req.params.id);
    if (!bench) return res.status(404).json({ success: false, message: 'Panchina non trovata' });

    const userId = req.user._id;
    const alreadyLiked = bench.likes.some((id) => id.toString() === userId.toString());

    if (alreadyLiked) {
      // Rimuovi like
      bench.likes = bench.likes.filter((id) => id.toString() !== userId.toString());
      // Rimuovi dai preferiti
      await User.findByIdAndUpdate(userId, { $pull: { favorites: bench._id } });
    } else {
      // Aggiungi like
      bench.likes.push(userId);
      // Aggiungi ai preferiti
      await User.findByIdAndUpdate(userId, { $addToSet: { favorites: bench._id } });
    }

    bench.likesCount = bench.likes.length;
    await bench.save();

    res.json({
      success: true,
      liked: !alreadyLiked,
      likesCount: bench.likesCount,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/benches/user/:userId
// @desc    Panchine di un utente specifico
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const benches = await Bench.find({ author: req.params.userId })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, benches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
