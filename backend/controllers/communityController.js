const { ForumCategory, ForumPost, Event, Mentorship } = require('../models/Community');
const User = require('../models/User');

// Forum Management

// Get forum categories
const getForumCategories = async (req, res) => {
  try {
    const categories = await ForumCategory.find({ isActive: true })
      .populate('moderators', 'name profile.avatar')
      .sort({ name: 1 });

    res.json(categories);
  } catch (error) {
    console.error('Get forum categories error:', error);
    res.status(500).json({ message: 'Server error fetching forum categories' });
  }
};

// Get forum posts
const getForumPosts = async (req, res) => {
  try {
    const { categoryId, page = 1, limit = 20, tags } = req.query;
    const skip = (page - 1) * limit;

    let query = { status: 'active' };
    if (categoryId) query.categoryId = categoryId;
    if (tags) query.tags = { $in: tags.split(',') };

    const posts = await ForumPost.find(query)
      .populate('authorId', 'name profile.avatar role')
      .populate('categoryId', 'name color')
      .populate('replies.authorId', 'name profile.avatar role')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ForumPost.countDocuments(query);

    res.json({
      posts,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get forum posts error:', error);
    res.status(500).json({ message: 'Server error fetching forum posts' });
  }
};

// Create forum post
const createForumPost = async (req, res) => {
  try {
    const { title, content, categoryId, tags = [] } = req.body;

    // Validate category exists
    const category = await ForumCategory.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Forum category not found' });
    }

    const post = new ForumPost({
      title,
      content,
      authorId: req.user._id,
      categoryId,
      tags
    });

    await post.save();

    // Update category post count
    await ForumCategory.findByIdAndUpdate(categoryId, {
      $inc: { postCount: 1 }
    });

    const populatedPost = await ForumPost.findById(post._id)
      .populate('authorId', 'name profile.avatar role')
      .populate('categoryId', 'name color');

    res.status(201).json({
      message: 'Forum post created successfully',
      post: populatedPost
    });

  } catch (error) {
    console.error('Create forum post error:', error);
    res.status(500).json({ message: 'Server error creating forum post' });
  }
};

// Reply to forum post
const replyToPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    const post = await ForumPost.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Forum post not found' });
    }

    if (post.isLocked) {
      return res.status(403).json({ message: 'This post is locked for replies' });
    }

    post.replies.push({
      authorId: req.user._id,
      content
    });

    await post.save();

    const updatedPost = await ForumPost.findById(postId)
      .populate('replies.authorId', 'name profile.avatar role');

    res.json({
      message: 'Reply added successfully',
      reply: updatedPost.replies[updatedPost.replies.length - 1]
    });

  } catch (error) {
    console.error('Reply to post error:', error);
    res.status(500).json({ message: 'Server error adding reply' });
  }
};

// Like/Unlike post
const togglePostLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await ForumPost.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Forum post not found' });
    }

    const existingLike = post.likes.find(like => like.userId.toString() === userId.toString());

    if (existingLike) {
      // Remove like
      post.likes = post.likes.filter(like => like.userId.toString() !== userId.toString());
    } else {
      // Add like
      post.likes.push({ userId });
    }

    await post.save();

    res.json({
      message: existingLike ? 'Like removed' : 'Like added',
      likesCount: post.likes.length,
      isLiked: !existingLike
    });

  } catch (error) {
    console.error('Toggle post like error:', error);
    res.status(500).json({ message: 'Server error toggling like' });
  }
};

// Event Management

// Get events
const getEvents = async (req, res) => {
  try {
    const { type, category, status = 'open', upcoming = true } = req.query;

    let query = {};
    if (type) query.type = type;
    if (category) query.category = category;
    if (status) query.status = status;
    if (upcoming === 'true') {
      query.startDate = { $gte: new Date() };
    }

    const events = await Event.find(query)
      .populate('organizer', 'name profile.avatar role')
      .populate('participants.userId', 'name profile.avatar')
      .sort({ startDate: 1 });

    res.json(events);

  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error fetching events' });
  }
};

// Create event
const createEvent = async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user._id
    };

    const event = new Event(eventData);
    await event.save();

    const populatedEvent = await Event.findById(event._id)
      .populate('organizer', 'name profile.avatar role');

    res.status(201).json({
      message: 'Event created successfully',
      event: populatedEvent
    });

  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error creating event' });
  }
};

// Register for event
const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if registration is still open
    if (event.status !== 'open') {
      return res.status(400).json({ message: 'Registration is closed for this event' });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    // Check if user already registered
    const existingRegistration = event.participants.find(
      p => p.userId.toString() === userId.toString()
    );

    if (existingRegistration) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    // Check max participants
    if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Add participant
    event.participants.push({ userId });
    await event.save();

    res.json({
      message: 'Successfully registered for event',
      participantCount: event.participants.length
    });

  } catch (error) {
    console.error('Register for event error:', error);
    res.status(500).json({ message: 'Server error registering for event' });
  }
};

// Mentorship Management

// Get mentorship programs
const getMentorshipPrograms = async (req, res) => {
  try {
    const { role, status } = req.query;
    const userId = req.user._id;

    let query = {};
    
    if (role === 'mentor') {
      query.mentorId = userId;
    } else if (role === 'mentee') {
      query.menteeId = userId;
    } else {
      // Show all programs user is involved in
      query.$or = [{ mentorId: userId }, { menteeId: userId }];
    }

    if (status) query.status = status;

    const programs = await Mentorship.find(query)
      .populate('mentorId', 'name profile.avatar role sportsProfile.primarySport')
      .populate('menteeId', 'name profile.avatar role sportsProfile.primarySport')
      .sort({ createdAt: -1 });

    res.json(programs);

  } catch (error) {
    console.error('Get mentorship programs error:', error);
    res.status(500).json({ message: 'Server error fetching mentorship programs' });
  }
};

// Request mentorship
const requestMentorship = async (req, res) => {
  try {
    const { mentorId, program, goals } = req.body;

    // Check if mentor exists and allows mentorship
    const mentor = await User.findById(mentorId);
    if (!mentor || !mentor.settings?.privacy?.allowMentorship) {
      return res.status(404).json({ message: 'Mentor not available' });
    }

    // Check if mentorship already exists
    const existingMentorship = await Mentorship.findOne({
      mentorId,
      menteeId: req.user._id,
      status: { $in: ['pending', 'active'] }
    });

    if (existingMentorship) {
      return res.status(400).json({ message: 'Mentorship request already exists' });
    }

    const mentorship = new Mentorship({
      mentorId,
      menteeId: req.user._id,
      program: program || 'general',
      goals: goals || [],
      status: 'pending'
    });

    await mentorship.save();

    const populatedMentorship = await Mentorship.findById(mentorship._id)
      .populate('mentorId', 'name profile.avatar')
      .populate('menteeId', 'name profile.avatar');

    res.status(201).json({
      message: 'Mentorship request sent successfully',
      mentorship: populatedMentorship
    });

  } catch (error) {
    console.error('Request mentorship error:', error);
    res.status(500).json({ message: 'Server error requesting mentorship' });
  }
};

// Respond to mentorship request
const respondToMentorshipRequest = async (req, res) => {
  try {
    const { mentorshipId } = req.params;
    const { action, message } = req.body; // action: 'accept' or 'decline'

    const mentorship = await Mentorship.findById(mentorshipId);
    if (!mentorship) {
      return res.status(404).json({ message: 'Mentorship request not found' });
    }

    // Check if user is the mentor
    if (mentorship.mentorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the mentor can respond to this request' });
    }

    if (mentorship.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been responded to' });
    }

    if (action === 'accept') {
      mentorship.status = 'active';
      mentorship.startDate = new Date();
    } else {
      mentorship.status = 'cancelled';
    }

    await mentorship.save();

    res.json({
      message: `Mentorship request ${action}ed successfully`,
      mentorship
    });

  } catch (error) {
    console.error('Respond to mentorship request error:', error);
    res.status(500).json({ message: 'Server error responding to mentorship request' });
  }
};

// Add mentorship session
const addMentorshipSession = async (req, res) => {
  try {
    const { mentorshipId } = req.params;
    const { date, duration, type, notes } = req.body;

    const mentorship = await Mentorship.findById(mentorshipId);
    if (!mentorship) {
      return res.status(404).json({ message: 'Mentorship not found' });
    }

    // Check if user is part of this mentorship
    const userId = req.user._id.toString();
    if (mentorship.mentorId.toString() !== userId && mentorship.menteeId.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    mentorship.sessions.push({
      date: date || new Date(),
      duration,
      type,
      notes
    });

    mentorship.progress.completedSessions = mentorship.sessions.length;
    await mentorship.save();

    res.json({
      message: 'Mentorship session added successfully',
      session: mentorship.sessions[mentorship.sessions.length - 1]
    });

  } catch (error) {
    console.error('Add mentorship session error:', error);
    res.status(500).json({ message: 'Server error adding mentorship session' });
  }
};

// Get available mentors
const getAvailableMentors = async (req, res) => {
  try {
    const { sport, experience } = req.query;

    let query = {
      role: 'coach',
      isActive: true,
      'settings.privacy.allowMentorship': true
    };

    if (sport) {
      query['sportsProfile.primarySport'] = sport;
    }

    if (experience) {
      query['sportsProfile.experience'] = { $in: [experience, 'professional'] };
    }

    const mentors = await User.find(query)
      .select('name profile.avatar profile.bio sportsProfile role')
      .limit(50);

    res.json(mentors);

  } catch (error) {
    console.error('Get available mentors error:', error);
    res.status(500).json({ message: 'Server error fetching mentors' });
  }
};

module.exports = {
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
};
