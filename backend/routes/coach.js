const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  getAthletes,
  getAthletePerformance,
  addFeedback
} = require('../controllers/coachController');

const router = express.Router();

// All routes require authentication and coach role
router.use(authMiddleware);
router.use(roleMiddleware(['coach']));

// @route   GET /coach/athletes
// @desc    Get all athletes
// @access  Private (Coach only)
router.get('/athletes', getAthletes);

// @route   GET /coach/athlete/:athleteId/performance
// @desc    Get specific athlete's performance data
// @access  Private (Coach only)
router.get('/athlete/:athleteId/performance', getAthletePerformance);

// @route   PUT /coach/performance/:performanceId/feedback
// @desc    Add feedback to athlete performance
// @access  Private (Coach only)
router.put('/performance/:performanceId/feedback', addFeedback);

module.exports = router;
