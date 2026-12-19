# AI Photoshoot Studio

A full-stack web application that turns plain e-commerce product and garment photos into studio-style visuals and virtual try-on shots using AI.

Small online sellers often only have raw product images and lack the budget for studio lighting, photographers, or models. AI Photoshoot Studio solves this with a straightforward workflow: upload a product photo, describe the look you want, and get a downloadable AI-generated image saved to your personal gallery.

---

## How It Works

From a user's perspective, the app runs as a three-step workflow:

1. **Create an account & sign in** — Users register or log in to access their private studio dashboard.
2. **Upload & describe** — Drag and drop a raw product image (`PNG`, `JPG`, or `WEBP`) and enter a styling prompt (or select one of the built-in quick prompts).
3. **Generate, compare & download** — The app uploads the image to cloud storage, sends it through an AI virtual try-on / image-styling pipeline, and shows a side-by-side **Original vs. AI Result** comparison with one-click download and persistent history.

### Under the Hood

```text
┌─────────────────────┐        REST API (JWT)        ┌──────────────────────────┐
│   React Frontend    │ ───────────────────────────► │   Node / Express Server  │
│  (Landing, Auth,    │ ◄─────────────────────────── │  /api/auth               │
│   Studio, History)  │     JSON + Image URLs        │  /api/upload             │
└─────────────────────┘                              │  /api/generate           │
                                                     └────┬───────┬────────┬────┘
                                                          │       │        │
                                      ┌───────────────────┘       │        └───────────────────┐
                                      ▼                           ▼                            ▼
                           ┌───────────────────┐       ┌────────────────────┐       ┌─────────────────────┐
                           │     MongoDB       │       │     Cloudinary     │       │   LightX AI API     │
                           │ (Users & History) │       │ (Originals &       │       │ (Virtual Try-On +   │
                           │                   │       │  Generated Assets) │       │  Async Polling)     │
                           └───────────────────┘       └────────────────────┘       └─────────────────────┘
```

1. **Memory-Streamed Uploads:** When a user submits a photo, `multer` holds the file in memory and `streamifier` pipes it straight to Cloudinary (`ai_photoshoot/originals`) without writing temporary files to disk.
2. **Prompt-Based Intent Detection:** Before calling the AI service, the backend inspects the prompt for model keywords (e.g., *female/woman/girl* or *male/man/boy*):
   - If a model is mentioned, the uploaded garment is paired with a preset model photo and sent to the **LightX Virtual Try-On API** (`v2/aivirtualtryon`).
   - If no model is mentioned, the product image is processed directly for background and lighting styling.
3. **Synchronous & Asynchronous Handling:** If LightX returns an `orderId` instead of an immediate image URL, the server automatically polls `v2/order-status` every 3 seconds (up to 20 attempts) until the render completes.
4. **Permanent Storage & History:** The final image is re-uploaded to Cloudinary (`ai_photoshoot/generated`) so external links never expire, linked to the authenticated user's MongoDB `Image` record, and returned to the UI.

---

## Features

- **Landing Page:** Visual overview of the product-to-studio transformation flow with example before/after cards.
- **Authentication & Session Management:**
  - Registration and login with `bcryptjs` password hashing (handled via a Mongoose pre-save hook).
  - 7-day JWT authentication attached automatically via an Axios request interceptor.
  - Client-side token expiration checks (`jwt-decode`) with automatic logout and protected `/dashboard` routing.
- **Interactive Studio Uploader:**
  - Drag-and-drop or click-to-browse image upload with instant preview and file removal.
  - 300-character prompt editor with live character counter and clickable quick-prompt presets.
- **Generation Progress Modal:**
  - Dedicated states for **Generating** (animated progress state), **Done** (side-by-side Original vs. AI Result with download/open actions), and **Error** (clear error messaging with retry).
- **Personal History Gallery:**
  - Displays all previous generations for the logged-in user in reverse-chronological order, with full-size lightbox preview and direct download.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router v7, Axios, `jwt-decode`, React Icons, CSS |
| **Backend** | Node.js, Express 5, Multer, Streamifier, Axios, `express-async-handler` |
| **Database** | MongoDB, Mongoose |
| **Media Storage** | Cloudinary |
| **AI Image Generation** | LightX External API (`v2/aivirtualtryon` & `v2/order-status`) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv` |

---

## Project Structure

```text
ECOM/
├── client/                         # React frontend (Create React App)
│   └── src/
│       ├── components/
│       │   ├── GenerationModal.jsx # Loading, before/after result, and error modal
│       │   ├── HistorySection.jsx  # Past generations grid + full-view lightbox
│       │   ├── ImageUploader.jsx   # Drag-and-drop uploader + prompt form
│       │   └── ProtectedRoute.jsx  # Route guard redirecting unauthenticated users
│       ├── context/
│       │   └── AuthContext.jsx     # Global auth state + JWT expiry check
│       ├── pages/
│       │   ├── Home.jsx            # Landing page
│       │   ├── Login.jsx           # Login form
│       │   ├── Register.jsx        # Sign-up form
│       │   └── Dashboard.jsx       # Main studio workspace
│       └── services/
│           └── api.js              # Axios instance with Bearer token interceptor
│
└── server/                         # Node.js / Express REST API
    ├── config/
    │   └── db.js                   # MongoDB connection helper
    ├── controllers/
    │   ├── authController.js       # Register & login logic
    │   └── generationController.js # Intent detection, LightX API calls, polling, history
    ├── middleware/
    │   ├── authMiddleware.js       # JWT verification (`protect`)
    │   └── errorMiddleware.js      # Express error handler
    ├── models/
    │   ├── User.js                 # User schema + bcrypt password hashing
    │   └── Image.js                # Generation record schema (originalUrl, generatedUrl, prompt)
    ├── routes/
    │   ├── authRoutes.js           # /api/auth/*
    │   ├── uploadRoutes.js         # /api/upload
    │   └── generationRoutes.js     # /api/generate/*
    └── server.js                   # Express app entry point
```

---

## API Overview

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Creates a new user account and returns a 7-day JWT + user profile. |
| `POST` | `/api/auth/login` | Public | Validates credentials and returns a 7-day JWT + user profile. |
| `POST` | `/api/upload` | Public | Accepts `multipart/form-data` (`file`), uploads to Cloudinary, and returns `{ url }`. |
| `POST` | `/api/generate` | Bearer JWT | Runs AI generation via LightX for `{ imageUrl, prompt }`, stores result in Cloudinary & MongoDB, and returns `{ image }`. |
| `GET` | `/api/generate/history` | Bearer JWT | Returns all generated `Image` records for the authenticated user, newest first. |

### Data Models

- **`User`**: `name`, `email` (unique), `password` (bcrypt-hashed), `timestamps`
- **`Image`**: `user` (ref `User`), `originalUrl`, `generatedUrl`, `prompt`, `timestamps`

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB** database (local instance or MongoDB Atlas)
- A **Cloudinary** account (for hosting original and generated images)
- A **LightX API key** (for virtual try-on / image generation)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ECOM
```

### 2. Configure and start the backend

```bash
cd server
npm install
```

Create a `server/.env` file with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
LIGHTX_API_KEY=your_lightx_api_key
```

Run the server:

```bash
npm run dev    # development (nodemon)
# or
npm start      # production (node)
```

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create a `client/.env` file pointing to your running backend (make sure the port matches `server/.env`):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the React app:

```bash
npm start
```

The app will open at `http://localhost:3000`.

---

## Current Limitations & Planned Improvements

- **Custom Model Selection:** Virtual try-on currently maps male/female prompts to two preset reference models; future iterations can let users choose from a model library or upload their own model image.
- **Upload Hardening:** Add JWT protection (`protect`), strict MIME-type validation, and file-size caps on `/api/upload`, and wire up the centralized `errorMiddleware.js` in `server.js`.
- **History Management:** Display the saved prompt alongside each history item and add delete/regenerate actions.
- **Dependency Cleanup:** Trim unused AI SDK packages from `server/package.json` left over from earlier provider experiments (Google GenAI / Hugging Face / fal.ai).
