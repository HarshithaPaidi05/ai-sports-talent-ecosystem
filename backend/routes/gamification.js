const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  getUserAchievements,
  getLeaderboards,
  awardPoints
} = require('../controllers/gamificationController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   GET /gamification/achievements/:userId?
// @desc    Get user achievements and gamification stats
// @access  Private (Athletes: own data, Coaches/Admins: any user)
router.get('/achievements/:userId?', getUserAchievements);

// @route   GET /gamification/leaderboards
// @desc    Get leaderboards (global, regional, sport-specific)
// @access  Private (All roles)
router.get('/leaderboards', getLeaderboards);

// @route   POST /gamification/award-points
// @desc    Award points for completed activities
// @access  Private (All roles)
router.post('/award-points', awardPoints);

module.exports = router;
