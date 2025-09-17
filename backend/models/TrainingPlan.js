const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  sets: Number,
  reps: String, // Can be "10" or "30 seconds" etc.
  weight: String,
  duration: String,
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high', 'maximum']
  },
  instructions: [String],
  videoUrl: String,
  equipment: [String]
});

const sessionSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true
  },
  name: String,
  type: {
    type: String,
    enum: ['strength', 'cardio', 'flexibility', 'skill', 'recovery', 'assessment']
  },
  duration: String,
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high', 'maximum']
  },
  warmup: [exerciseSchema],
  mainWorkout: [exerciseSchema],
  cooldown: [exerciseSchema],
  notes: String,
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  feedback: String
});

const weekSchema = new mongoose.Schema({
  week: {
    type: Number,
    required: true
  },
  theme: String,
  goals: [String],
  sessions: [sessionSchema],
  restDays: [Number], // Array of day numbers
  notes: String
});

const trainingPlanSchema = new mongoose.Schema({
  athleteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coachId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    enum: ['ai-generated', 'coach-created', 'template', 'custom'],
    default: 'ai-generated'
  },
  sportCategory: {
    type: String,
    enum: ['track-field', 'swimming', 'gymnastics', 'team-sports', 'martial-arts', 'general'],
    default: 'general'
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'elite'],
    required: true
  },
  duration: {
    weeks: {
      type: Number,
      required: true
    },
    sessionsPerWeek: Number
  },
  focusAreas: [{
    type: String,
    enum: ['speed', 'strength', 'endurance', 'agility', 'flexibility', 'technique', 'mental']
  }],
  weeks: [weekSchema],
  goals: {
    primary: [String],
    secondary: [String]
  },
  prerequisites: [String],
  equipment: [String],
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'completed', 'cancelled'],
    default: 'draft'
  },
  progress: {
    completedSessions: {
      type: Number,
      default: 0
    },
    totalSessions: Number,
    currentWeek: {
      type: Number,
      default: 1
    },
    percentage: {
      type: Number,
      default: 0
    }
  },
  startDate: Date,
  endDate: Date,
  aiParameters: {
    baselineAssessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TalentAssessment'
    },
    adaptiveAdjustments: [{
      date: Date,
      reason: String,
      changes: String
    }]
  }
}, {
  timestamps: true
});

// Indexes
trainingPlanSchema.index({ athleteId: 1, status: 1 });
trainingPlanSchema.index({ coachId: 1 });
trainingPlanSchema.index({ status: 1, startDate: 1 });

module.exports = mongoose.model('TrainingPlan', trainingPlanSchema);
