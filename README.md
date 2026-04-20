<div align="center">

# 🪑 Benchy

**Discover and share your favourite benches — a social mobile app for bench lovers**

[![React Native](https://img.shields.io/badge/React%20Native-Expo-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://expo.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)](https://jwt.io)
[![Cloudinary](https://img.shields.io/badge/Media-Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)](https://cloudinary.com)

</div>

---

## Overview

**Benchy** is a mobile app that lets users discover, add, and like their favourite benches. Built with a full React Native + Node.js stack, it features an interactive map, photo uploads, GPS auto-detection, and a social like system.

---

## Features

- 🗺️ **Interactive map** — Custom pins, tap preview, GPS centering
- 📋 **Browse list** — Text search, tag filters, infinite scroll pagination
- 🪑 **Bench detail** — Photo carousel, mini-map, like button, author info
- ➕ **Add a bench** — Camera/gallery upload, automatic GPS + reverse geocoding, tag selection
- 👤 **Profile** — My benches, liked benches (auto-updated)
- 🔐 **Auth** — JWT-based register / login / logout

---

## Project Structure

```
panchine app/
├── panchine-backend/     ← Node.js + Express REST API
└── panchine-app/         ← React Native (Expo) mobile app
```

---

## Setup

### Backend

```bash
cd panchine-backend
npm install
cp .env.example .env
```

Configure `.env`:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret   # openssl rand -hex 32
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

```bash
npm run dev    # development (nodemon)
npm start      # production
```

Server runs on `http://localhost:5000`

### Mobile App

```bash
npm install -g expo-cli   # if not installed
cd panchine-app
npm install
```

In `panchine-app/services/api.js`, set your local IP:

```js
const BASE_URL = 'http://192.168.x.x:5000/api';  // use your machine IP, not localhost
```

```bash
npm start
```

Scan the QR code with **Expo Go** on your phone.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login |
| `GET` | `/api/auth/me` | Get current user profile |
| `GET` | `/api/benches` | List benches (with filters) |
| `GET` | `/api/benches/map` | Benches for map view |
| `GET` | `/api/benches/:id` | Bench detail |
| `POST` | `/api/benches` | Add a bench (with photo) |
| `POST` | `/api/benches/:id/like` | Toggle like |
| `DELETE` | `/api/benches/:id` | Delete a bench |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile app | React Native + Expo |
| Navigation | React Navigation v6 |
| Map | react-native-maps |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Media storage | Cloudinary |
| Icons | @expo/vector-icons (Ionicons) |

---

## Deployment

**Backend**
- [Railway](https://railway.app) — free Node.js + MongoDB hosting
- [Render](https://render.com)

**App**
- [Expo EAS Build](https://docs.expo.dev/build/introduction/) — generates `.apk` / `.ipa` for Android & iOS

---

## Author

**Alessandro Riccardi** — Data Scientist & Full-Stack Developer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/alessandro-riccardi-83b3b3257/)
[![GitHub](https://img.shields.io/badge/GitHub-Riccardi4le-181717?style=flat-square&logo=github)](https://github.com/Riccardi4le)
