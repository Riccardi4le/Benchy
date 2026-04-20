# 🪑 Panchine App

App mobile per condividere le panchine preferite. Costruita con **React Native (Expo)** + **Node.js/Express** + **MongoDB**.

---

## Struttura del progetto

```
panchine app/
├── panchine-backend/     ← API Node.js + Express
└── panchine-app/         ← App React Native (Expo)
```

---

## ⚙️ Setup Backend

### 1. Installa le dipendenze
```bash
cd panchine-backend
npm install
```

### 2. Crea il file `.env`
```bash
cp .env.example .env
```
Poi modifica `.env` con i tuoi valori:
- `MONGODB_URI` — stringa di connessione MongoDB (locale o Atlas)
- `JWT_SECRET` — stringa casuale lunga (es. genera con `openssl rand -hex 32`)
- Credenziali **Cloudinary** per l'upload delle foto (gratuito su [cloudinary.com](https://cloudinary.com))

### 3. Avvia il server
```bash
npm run dev      # sviluppo (con nodemon)
npm start        # produzione
```

Il server gira su `http://localhost:5000`.

### Endpoint principali

| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrazione |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Profilo utente |
| GET | `/api/benches` | Lista panchine (con filtri) |
| GET | `/api/benches/map` | Panchine per la mappa |
| GET | `/api/benches/:id` | Dettaglio panchina |
| POST | `/api/benches` | Aggiungi panchina (+ foto) |
| POST | `/api/benches/:id/like` | Like/unlike |
| DELETE | `/api/benches/:id` | Elimina panchina |

---

## 📱 Setup App React Native

### 1. Installa Expo CLI (se non ce l'hai)
```bash
npm install -g expo-cli
```

### 2. Installa le dipendenze
```bash
cd panchine-app
npm install
```

### 3. Configura l'URL del backend
Apri `panchine-app/services/api.js` e modifica:
```js
const BASE_URL = 'http://TUO_IP_LOCALE:5000/api';
```
> ⚠️ Su dispositivo fisico usa l'IP della tua macchina (es. `192.168.1.100`), non `localhost`.

### 4. Avvia l'app
```bash
npm start
```
Poi scansiona il QR code con l'app **Expo Go** sul tuo telefono.

---

## 🧩 Funzionalità implementate

- **Autenticazione** — Registrazione, login, logout con JWT
- **Mappa interattiva** — Pin personalizzati, preview al tap, centratura GPS
- **Lista panchine** — Ricerca testuale, filtri per tag, paginazione infinita
- **Dettaglio panchina** — Carosello foto, mini-mappa, like, info autore
- **Aggiungi panchina** — Upload foto (fotocamera o galleria), GPS automatico, geocoding inverso, tag
- **Profilo** — Le mie panchine, preferiti (auto-aggiornati con i like)

---

## 🚀 Deployment (opzionale)

### Backend
- [Railway](https://railway.app) — deploy gratuito di Node.js + MongoDB
- [Render](https://render.com)
- [Heroku](https://heroku.com)

### App
- [Expo EAS Build](https://docs.expo.dev/build/introduction/) — genera .apk/.ipa per iOS e Android

---

## 🛠 Stack tecnologico

| Layer | Tecnologia |
|-------|-----------|
| App mobile | React Native + Expo |
| Navigazione | React Navigation v6 |
| Mappa | react-native-maps |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Foto | Cloudinary |
| Icone | @expo/vector-icons (Ionicons) |
