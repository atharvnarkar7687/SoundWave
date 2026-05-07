# Spotify Clone Modern

A production-ready Spotify-style music streaming web app built with React, Tailwind CSS, Node.js, Express, and MongoDB. The original static HTML/CSS/JS player has been upgraded into a deployable full-stack app with global playback state, REST APIs, polished glass UI, responsive layouts, search, filters, favorites, recently played tracks, queue controls, shuffle, repeat, persistent volume, JWT auth, and MongoDB seeding.

The app ships with 5 playable local demo tracks plus a 100-song catalog across Taylor Swift, The Weeknd, Ariana Grande, Ed Sheeran, Dua Lipa, Drake, Billie Eilish, Post Malone, SZA, and Bruno Mars. Catalog entries are metadata-only until you attach licensed audio URLs in MongoDB.

## Folder Structure

```text
spotify-clone-modern/
  backend/
    public/
      covers/
      songs/
    src/
      config/
      data/
      middleware/
      models/
      routes/
      server.js
  frontend/
    public/
    src/
      components/
      context/
      hooks/
      services/
      utils/
      App.jsx
      main.jsx
      index.css
  .env.example
  render.yaml
  package.json
  README.md
```

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend environment file:

```bash
cp backend/.env.example backend/.env
```

3. Update `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/spotify_clone
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

If `MONGO_URI` is omitted or unavailable in local development, the API uses bundled demo data so the app still runs. For production, configure MongoDB Atlas.

4. Create frontend environment file:

```bash
echo VITE_API_URL=http://localhost:5000/api > frontend/.env
```

5. Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

## Production Build

```bash
npm run build
npm start
```

The frontend build outputs to `frontend/dist`. The backend serves API and audio assets from `backend/public`.

## API Documentation

Base URL locally:

```text
http://localhost:5000/api
```

### Health

```http
GET /health
```

Returns:

```json
{ "status": "ok", "service": "spotify-clone-api" }
```

### Songs

```http
GET /songs
GET /songs?search=closer
GET /songs?artist=Taylor%20Swift
GET /songs?playable=true
GET /songs/meta
GET /songs/:id
```

Song response:

```json
{
  "id": "closer",
  "title": "Closer",
  "artist": "The Chainsmokers",
  "album": "Demo Library",
  "genre": "Electropop",
  "year": 2016,
  "url": "http://localhost:5000/songs/Closer.mp3",
  "cover": "http://localhost:5000/covers/default-cover.jpg",
  "duration": 244,
  "isPlayable": true,
  "sourceType": "local",
  "popularity": 88
}
```

### Playlists

```http
GET /playlists
POST /playlists
```

`POST /playlists` requires `Authorization: Bearer <token>` and MongoDB.

Playlist response:

```json
{
  "id": "daily-rotation",
  "name": "Daily Rotation",
  "description": "Your current local collection, ready to stream.",
  "cover": "http://localhost:5000/covers/default-cover.jpg",
  "gradient": "from-orange-400 via-rose-500 to-purple-700",
  "songs": []
}
```

### Auth

```http
POST /auth/register
POST /auth/login
```

Register body:

```json
{
  "name": "Sumit",
  "email": "sumit@example.com",
  "password": "password123"
}
```

Login body:

```json
{
  "email": "sumit@example.com",
  "password": "password123"
}
```

Auth response:

```json
{
  "token": "jwt-token",
  "user": {
    "id": "mongodb-user-id",
    "name": "Sumit",
    "email": "sumit@example.com"
  }
}
```

### Users

```http
GET /users/me
POST /users/me/favorites/:songId
```

Both endpoints require `Authorization: Bearer <token>` and MongoDB.

## Deployment

### MongoDB Atlas

1. Create a free Atlas cluster.
2. Create a database user and allow network access from your deployment provider.
3. Copy the connection string into `MONGO_URI`.
4. On backend boot, the seed process upserts the 5 playable local songs, 100 catalog songs, and default playlists.
5. Replace catalog `url` fields with licensed audio URLs and set `isPlayable: true` when you have streaming rights.

### Backend on Render or Railway

Use `backend` as the service root.

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Environment variables:

```env
NODE_ENV=production
PORT=5000
MONGO_URI=your-atlas-uri
JWT_SECRET=your-production-secret
CLIENT_URL=https://your-vercel-app.vercel.app
```

After deploy, test:

```text
https://your-backend-url/api/health
```

### Frontend on Vercel

Use `frontend` as the project root.

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

Environment variables:

```env
VITE_API_URL=https://your-backend-url/api
```

After frontend deployment, add the Vercel domain to backend `CLIENT_URL`.

## Features

- React + Vite frontend with Tailwind CSS
- Premium dark Spotify-style glassmorphism UI
- Responsive sidebar, playlist grid, song list, and floating player
- Loading skeletons and smooth hover/press micro-interactions
- Global audio player state with Context API
- Seek sync, queue, shuffle, repeat, and persistent volume
- Favorites and recently played stored locally
- Search powered by the API
- Artist filters and playable-only catalog filtering
- MongoDB upsert seed for 100 catalog songs
- Production hardening with Helmet, compression, rate limiting, and stricter CORS
- Keyboard shortcuts: Space, arrows, `n`, `p`
- Express REST API with CORS and environment-based configuration
- MongoDB models for Song, Playlist, and User
- JWT login/register endpoints
- Static audio serving from `backend/public/songs`
