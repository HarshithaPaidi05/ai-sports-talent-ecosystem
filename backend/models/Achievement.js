const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['performance', 'consistency', 'improvement', 'milestone', 'social', 'special'],
    required: true
  },
  icon: {
    type: String,
    default: '🏆'
  },
  color: {
    type: String,
    default: '#FFD700'
  },
  criteria: {
    type: {
      type: String,
      enum: ['single_metric', 'total_sessions', 'streak', 'improvement', 'assessment_score', 'custom'],
      required: true
    },
    metric: String, // e.g., 'speed', 'total_workouts'
    threshold: Number,
    timeframe: String, // e.g., 'daily', 'weekly', 'monthly'
    comparison: {
      type: String,
      enum: ['greater_than', 'less_than', 'equal_to', 'improvement_percentage'],
      default: 'greater_than'
    }
  },
  points: {
    type: Number,
    default: 10
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const userAchievementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  achievementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement',
    required: true
  },
  unlockedAt: {
    type: Date,
    default: Date.now
  },
  progress: {
    current: {
      type: Number,
      default: 0
    },
    required: {
      type: Number,
      required: true
    },
    percentage: {
      type: Number,
      default: 0
    }
  },
  isUnlocked: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
achievementSchema.index({ category: 1, isActive: 1 });
userAchievementSchema.index({ userId: 1, isUnlocked: 1 });
userAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

const Achievement = mongoose.model('Achievement', achievementSchema);
const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);

module.exports = { Achievement, UserAchievement };
