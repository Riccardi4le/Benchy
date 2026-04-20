const mongoose = require('mongoose');

const BenchSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Il titolo è obbligatorio'],
      trim: true,
      maxlength: [100, 'Il titolo non può superare i 100 caratteri'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La descrizione non può superare i 500 caratteri'],
      default: '',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Le coordinate sono obbligatorie'],
      },
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    photos: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: null }, // Cloudinary public ID
      },
    ],
    tags: [
      {
        type: String,
        enum: ['panoramica', 'parco', 'mare', 'montagna', 'città', 'tranquilla', 'romantica', 'storica'],
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indice geospaziale per la mappa
BenchSchema.index({ location: '2dsphere' });

// Aggiorna likesCount al salvataggio
BenchSchema.pre('save', function (next) {
  this.likesCount = this.likes.length;
  next();
});

module.exports = mongoose.model('Bench', BenchSchema);
