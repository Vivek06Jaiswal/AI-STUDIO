const express =require( 'express');
const { generate, getHistory } =require( '../controllers/generationController.js');
const { protect } =require( '../middleware/authMiddleware.js');

const router = express.Router();

// Apply 'protect' middleware before the controller
// router.post('/', protect, generateContent);
router.post('/', protect, generate);
router.get('/history', protect, getHistory);
module.exports= router;