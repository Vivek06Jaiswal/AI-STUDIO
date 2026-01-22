require('dotenv').config();

const express = require('express');
const cors = require('cors'); // Import cors
const connectDB = require('./config/db');

// Import routes
const authRoutes = require ( './routes/authRoutes.js');
const generationRoutes =require('./routes/generationRoutes.js');
const uploadRoutes =require ('./routes/uploadRoutes.js');

// Import middleware
// import { notFound, errorHandler } from './middleware/errorHandler.js';

// Load env vars

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // To accept JSON data

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/generate', generationRoutes);
app.use('/api/upload', uploadRoutes);
// Error Handling Middleware
// app.use(notFound);
// app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));