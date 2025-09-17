const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  upload,
  uploadVideo,
  getPerformance,
  createPerformance,
  updatePerformance,
  deletePerformance
} = require('../controllers/athleteController');

const router = express.Router();

// All routes require authentication and athlete role
router.use(authMiddleware);
router.use(roleMiddleware(['athlete']));

// @route   POST /athlete/upload
// @desc    Upload video file
// @access  Private (Athlete only)
router.post('/upload', upload.single('video'), uploadVideo);

// @route   GET /athlete/performance
// @desc    Get athlete's performance data
// @access  Private (Athlete only)
router.get('/performance', getPerformance);

// @route   POST /athlete/performance
// @desc    Create new performance data
// @access  Private (Athlete only)
router.post('/performance', createPerformance);

// @route   PUT /athlete/performance/:id
// @desc    Update performance data
// @access  Private (Athlete only)
router.put('/performance/:id', updatePerformance);

// @route   DELETE /athlete/performance/:id
// @desc    Delete performance data
// @access  Private (Athlete only)
router.delete('/performance/:id', deletePerformance);

module.exports = router;
