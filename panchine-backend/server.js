const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploads statici (fallback se non si usa Cloudinary)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/benches', require('./routes/benches'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Panchine API è attiva 🪑' });
});

// Gestione errori globale
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Errore interno del server',
  });
});

// Connessione MongoDB
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/panchine_db';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connesso');
    app.listen(PORT, () => {
      console.log(`🚀 Server avviato su http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Errore connessione MongoDB:', err.message);
    process.exit(1);
  });
