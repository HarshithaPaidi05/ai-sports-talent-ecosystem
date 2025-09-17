const mongoose = require('mongoose');

const talentAssessmentSchema = new mongoose.Schema({
  athleteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assessmentType: {
    type: String,
    enum: ['initial', 'periodic', 'comprehensive', 'sport-specific'],
    required: true
  },
  videoUrl: {
    type: String,
    required: false
  },
  aiAnalysis: {
    overallScore: {
      type: Number,
      min: 0,
      max: 100
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    physicalAttributes: {
      speed: Number,
      agility: Number,
      strength: Number,
      endurance: Number,
      flexibility: Number
    },
    technicalSkills: {
      form: Number,
      consistency: Number,
      precision: Number
    },
    mentalAttributes: {
      focus: Number,
      determination: Number,
      adaptability: Number
    },
    movementAnalysis: {
      posture: {
        score: Number,
        issues: [String]
      },
      balance: {
        score: Number,
        leftRightRatio: Number
      },
      coordination: {
        score: Number,
        armLegSync: Number
      },
      technique: {
        score: Number,
        recommendations: [String]
      }
    }
  },
  talentScore: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    category: {
      type: String,
      enum: ['Elite', 'High Potential', 'Promising', 'Developing', 'Beginner']
    },
    breakdown: {
      physical: Number,
      technique: Number,
      consistency: Number,
      potential: Number
    },
    recommendations: [String]
  },
  injuryRisk: {
    level: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH']
    },
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    factors: {
      overtraining: String,
      imbalances: String,
      technique: String,
      loadProgression: String
    },
    recommendations: [String],
    alertLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH']
    }
  },
  standardizedTests: [{
    testName: {
      type: String,
      required: true
    },
    result: {
      value: Number,
      unit: String,
      percentile: Number
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  coachNotes: {
    type: String,
    default: ''
  },
  assessorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'reviewed'],
    default: 'pending'
  },
  sportCategory: {
    type: String,
    enum: ['track-field', 'swimming', 'gymnastics', 'team-sports', 'martial-arts', 'general'],
    default: 'general'
  }
}, {
  timestamps: true
});

// Index for efficient queries
talentAssessmentSchema.index({ athleteId: 1, createdAt: -1 });
talentAssessmentSchema.index({ 'talentScore.category': 1 });
talentAssessmentSchema.index({ 'injuryRisk.level': 1 });

module.exports = mongoose.model('TalentAssessment', talentAssessmentSchema);
