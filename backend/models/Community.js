const mongoose = require('mongoose');

// Forum Categories and Posts
const forumCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  icon: String,
  color: String,
  isActive: {
    type: Boolean,
    default: true
  },
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  postCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const forumPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ForumCategory',
    required: true
  },
  tags: [String],
  attachments: [{
    type: String, // File URLs
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  replies: [{
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: 2000
    },
    likes: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      likedAt: {
        type: Date,
        default: Date.now
      }
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPinned: {
    type: Boolean,
    default: false
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'hidden', 'deleted'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Events and Competitions
const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    enum: ['competition', 'training-camp', 'workshop', 'webinar', 'challenge'],
    required: true
  },
  category: {
    type: String,
    enum: ['track-field', 'swimming', 'gymnastics', 'team-sports', 'martial-arts', 'general'],
    default: 'general'
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['online', 'physical', 'hybrid']
    },
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  registrationDeadline: Date,
  maxParticipants: Number,
  entryFee: {
    amount: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  },
  eligibility: {
    ageMin: Number,
    ageMax: Number,
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'all']
    },
    requirements: [String]
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    registeredAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['registered', 'confirmed', 'attended', 'cancelled'],
      default: 'registered'
    },
    performance: {
      score: Number,
      rank: Number,
      notes: String
    }
  }],
  rules: [String],
  prizes: [{
    position: String,
    description: String,
    value: String
  }],
  status: {
    type: String,
    enum: ['draft', 'open', 'closed', 'ongoing', 'completed', 'cancelled'],
    default: 'draft'
  },
  bannerImage: String,
  tags: [String]
}, {
  timestamps: true
});

// Mentorship Program
const mentorshipSchema = new mongoose.Schema({
  mentorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  menteeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  program: {
    type: String,
    enum: ['general', 'performance', 'nutrition', 'mental-health', 'career'],
    default: 'general'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  goals: [String],
  sessions: [{
    date: Date,
    duration: Number, // in minutes
    type: {
      type: String,
      enum: ['video-call', 'chat', 'in-person', 'email']
    },
    notes: String,
    feedback: {
      mentorRating: Number,
      menteeRating: Number,
      mentorComments: String,
      menteeComments: String
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'active', 'paused', 'completed', 'cancelled'],
    default: 'pending'
  },
  progress: {
    completedSessions: {
      type: Number,
      default: 0
    },
    goalsAchieved: Number,
    overallRating: Number
  }
}, {
  timestamps: true
});

// Leaderboards
const leaderboardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['global', 'regional', 'age-group', 'sport-specific', 'custom'],
    required: true
  },
  category: {
    type: String,
    enum: ['points', 'achievements', 'performance', 'consistency', 'improvement'],
    required: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly', 'all-time'],
    required: true
  },
  criteria: {
    sport: String,
    ageMin: Number,
    ageMax: Number,
    region: String,
    metric: String
  },
  entries: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rank: Number,
    score: Number,
    change: Number, // Change from previous period
    badge: String
  }],
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
forumCategorySchema.index({ isActive: 1 });
forumPostSchema.index({ categoryId: 1, createdAt: -1 });
forumPostSchema.index({ authorId: 1 });
forumPostSchema.index({ tags: 1 });

eventSchema.index({ startDate: 1, status: 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ organizer: 1 });

mentorshipSchema.index({ mentorId: 1, status: 1 });
mentorshipSchema.index({ menteeId: 1, status: 1 });

leaderboardSchema.index({ type: 1, category: 1, period: 1 });
leaderboardSchema.index({ isActive: 1, lastUpdated: -1 });

const ForumCategory = mongoose.model('ForumCategory', forumCategorySchema);
const ForumPost = mongoose.model('ForumPost', forumPostSchema);
const Event = mongoose.model('Event', eventSchema);
const Mentorship = mongoose.model('Mentorship', mentorshipSchema);
const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

module.exports = {
  ForumCategory,
  ForumPost,
  Event,
  Mentorship,
  Leaderboard
};
