const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  // Forum
  getForumCategories,
  getForumPosts,
  createForumPost,
  replyToPost,
  togglePostLike,
  
  // Events
  getEvents,
  createEvent,
  registerForEvent,
  
  // Mentorship
  getMentorshipPrograms,
  requestMentorship,
  respondToMentorshipRequest,
  addMentorshipSession,
  getAvailableMentors
} = require('../controllers/communityController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Forum Routes
// @route   GET /community/forum/categories
// @desc    Get forum categories
// @access  Private (All roles)
router.get('/forum/categories', getForumCategories);

// @route   GET /community/forum/posts
// @desc    Get forum posts with pagination and filtering
// @access  Private (All roles)
router.get('/forum/posts', getForumPosts);

// @route   POST /community/forum/posts
// @desc    Create new forum post
// @access  Private (All roles)
router.post('/forum/posts', createForumPost);

// @route   POST /community/forum/posts/:postId/reply
// @desc    Reply to forum post
// @access  Private (All roles)
router.post('/forum/posts/:postId/reply', replyToPost);

// @route   POST /community/forum/posts/:postId/like
// @desc    Like/Unlike forum post
// @access  Private (All roles)
router.post('/forum/posts/:postId/like', togglePostLike);

// Event Routes
// @route   GET /community/events
// @desc    Get events with filtering
// @access  Private (All roles)
router.get('/events', getEvents);

// @route   POST /community/events
// @desc    Create new event
// @access  Private (Coaches and Admins)
router.post('/events', 
  roleMiddleware(['coach', 'admin']),
  createEvent
);

// @route   POST /community/events/:eventId/register
// @desc    Register for event
// @access  Private (Athletes)
router.post('/events/:eventId/register',
  roleMiddleware(['athlete']),
  registerForEvent
);

// Mentorship Routes
// @route   GET /community/mentorship
// @desc    Get mentorship programs for user
// @access  Private (All roles)
router.get('/mentorship', getMentorshipPrograms);

// @route   GET /community/mentorship/mentors
// @desc    Get available mentors
// @access  Private (Athletes)
router.get('/mentorship/mentors',
  roleMiddleware(['athlete']),
  getAvailableMentors
);

// @route   POST /community/mentorship/request
// @desc    Request mentorship
// @access  Private (Athletes)
router.post('/mentorship/request',
  roleMiddleware(['athlete']),
  requestMentorship
);

// @route   POST /community/mentorship/:mentorshipId/respond
// @desc    Respond to mentorship request
// @access  Private (Coaches)
router.post('/mentorship/:mentorshipId/respond',
  roleMiddleware(['coach']),
  respondToMentorshipRequest
);

// @route   POST /community/mentorship/:mentorshipId/session
// @desc    Add mentorship session
// @access  Private (Athletes and Coaches involved in the mentorship)
router.post('/mentorship/:mentorshipId/session', addMentorshipSession);

module.exports = router;
