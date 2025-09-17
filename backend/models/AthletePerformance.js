const mongoose = require('mongoose');

const athletePerformanceSchema = new mongoose.Schema({
  athleteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  videoUrl: {
    type: String,
    required: false
  },
  metrics: {
    speed: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    stamina: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    strength: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    }
  },
  feedback: {
    type: String,
    default: ''
  },
  coachId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AthletePerformance', athletePerformanceSchema);
