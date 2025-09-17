const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    required: true,
    enum: ['athlete', 'coach', 'admin'],
    default: 'athlete'
  },
  profile: {
    avatar: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    height: Number, // in cm
    weight: Number, // in kg
    location: {
      state: String,
      district: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    languages: [String],
    bio: String,
    socialMedia: {
      instagram: String,
      twitter: String,
      youtube: String
    }
  },
  sportsProfile: {
    primarySport: {
      type: String,
      enum: ['track-field', 'swimming', 'gymnastics', 'team-sports', 'martial-arts', 'general']
    },
    secondarySports: [String],
    experience: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'professional']
    },
    achievements: [String],
    goals: [String],
    disabilities: [String], // For inclusive sports programs
    medicalConditions: [String]
  },
  gamification: {
    level: {
      type: Number,
      default: 1
    },
    totalPoints: {
      type: Number,
      default: 0
    },
    streak: {
      current: {
        type: Number,
        default: 0
      },
      longest: {
        type: Number,
        default: 0
      },
      lastActiveDate: Date
    },
    badges: [{
      badgeId: String,
      earnedAt: Date,
      category: String
    }]
  },
  settings: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      }
    },
    privacy: {
      profileVisibility: {
        type: String,
        enum: ['public', 'athletes-only', 'coaches-only', 'private'],
        default: 'public'
      },
      showLocation: {
        type: Boolean,
        default: false
      },
      allowMentorship: {
        type: Boolean,
        default: true
      }
    },
    preferences: {
      language: {
        type: String,
        default: 'en'
      },
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'light'
      },
      units: {
        type: String,
        enum: ['metric', 'imperial'],
        default: 'metric'
      }
    }
  },
  verification: {
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    isPhoneVerified: {
      type: Boolean,
      default: false
    },
    isIdentityVerified: {
      type: Boolean,
      default: false
    },
    documents: [{
      type: String,
      url: String,
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      }
    }]
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
