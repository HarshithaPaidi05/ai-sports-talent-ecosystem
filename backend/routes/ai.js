const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  upload
} = require('../controllers/athleteController');
const {
  analyzeVideo,
  getAssessments,
  generateTrainingPlan,
  getStandardizedTests,
  submitTestResults
} = require('../controllers/aiController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /ai/analyze-video
// @desc    AI video analysis for talent assessment
// @access  Private (Athletes and Coaches)
router.post('/analyze-video', 
  roleMiddleware(['athlete', 'coach']),
  upload.single('video'),
  analyzeVideo
);

// @route   GET /ai/assessments/:athleteId?
// @desc    Get AI assessment results
// @access  Private (Athletes: own data, Coaches/Admins: any athlete)
router.get('/assessments/:athleteId?', getAssessments);

// @route   POST /ai/training-plan/:athleteId?
// @desc    Generate personalized AI training plan
// @access  Private (Athletes: own plan, Coaches: for their athletes)
router.post('/training-plan/:athleteId?', generateTrainingPlan);

// @route   GET /ai/standardized-tests
// @desc    Get standardized fitness tests
// @access  Private (All roles)
router.get('/standardized-tests', getStandardizedTests);

// @route   POST /ai/submit-test-results
// @desc    Submit standardized test results
// @access  Private (Athletes only)
router.post('/submit-test-results', 
  roleMiddleware(['athlete']),
  submitTestResults
);

module.exports = router;
