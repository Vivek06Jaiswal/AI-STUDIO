# AI Photoshoot Studio

A full-stack MERN application that turns plain e-commerce product and garment photos into studio-quality visuals and virtual try-on shots using AI — no photographers, studio lighting, or models required.

---

## Core Concept

1. **Upload** — Seller drops in a raw product or garment photo (`PNG`, `JPG`, `WEBP`).
2. **Prompt** — Describes the desired look (e.g., studio lighting, background, or wearing it on a male/female model).
3. **Generate** — The backend streams the image to **Cloudinary**, detects model intent from the prompt, and calls the **LightX AI Virtual Try-On API** (with automatic async status polling).
4. **Compare & Save** — Results are permanently stored on Cloudinary, linked to the user in **MongoDB**, and shown in a side-by-side **Original vs. AI Result** view with download and full generation history.

```text
React Frontend ──► Express REST API (JWT) ──► Cloudinary (Image Storage)
                                          ├──► LightX AI API (Virtual Try-On + Polling)
                                          └──► MongoDB (Users & Generation History)
```

---

## Key Features

- **JWT Authentication** — Sign up, login, `bcryptjs` password hashing, protected dashboard, and auto-logout on expired tokens.
- **Drag-and-Drop Studio** — Instant image preview, 300-char prompt input, and one-click prompt presets.
- **Virtual Try-On & Styling** — Automatically pairs garments with model references when prompts mention a model, or runs direct product styling otherwise.
- **Before / After & History** — Side-by-side result modal, full-size lightbox viewer, direct download, and per-user history gallery.

---

## Tech Stack

- **Frontend:** React 19, React Router v7, Axios, `jwt-decode`
- **Backend:** Node.js, Express 5, Multer + Streamifier (memory-streamed uploads)
- **Database & Storage:** MongoDB (Mongoose), Cloudinary
- **AI Engine:** LightX Virtual Try-On API (`v2/aivirtualtryon`, `v2/order-status`)

---

## Quick Start

```bash
git clone https://github.com/Vivek06Jaiswal/AI-STUDIO.git
cd AI-STUDIO
```

**1. Backend (`server/.env`):**
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
LIGHTX_API_KEY=your_lightx_api_key
```
```bash
cd server && npm install && npm run dev
```

**2. Frontend (`client/.env`):**
```env
REACT_APP_API_URL=http://localhost:5000/api
```
```bash
cd client && npm install && npm start
```
