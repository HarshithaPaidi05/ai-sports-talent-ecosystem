const User = require('../models/User');
const AthletePerformance = require('../models/AthletePerformance');

// Get all athletes
const getAthletes = async (req, res) => {
  try {
    const athletes = await User.find({ role: 'athlete' }).select('-password');
    res.json(athletes);
  } catch (error) {
    console.error('Get athletes error:', error);
    res.status(500).json({ message: 'Server error fetching athletes' });
  }
};

// Get athlete performance data
const getAthletePerformance = async (req, res) => {
  try {
    const { athleteId } = req.params;
    
    const performances = await AthletePerformance.find({ athleteId })
      .populate('athleteId', 'name email')
      .sort({ createdAt: -1 });

    res.json(performances);
  } catch (error) {
    console.error('Get athlete performance error:', error);
    res.status(500).json({ message: 'Server error fetching athlete performance' });
  }
};

// Add feedback to athlete performance
const addFeedback = async (req, res) => {
  try {
    const { performanceId } = req.params;
    const { feedback } = req.body;

    const performance = await AthletePerformance.findByIdAndUpdate(
      performanceId,
      { 
        feedback,
        coachId: req.user._id
      },
      { new: true }
    ).populate('athleteId', 'name email');

    if (!performance) {
      return res.status(404).json({ message: 'Performance data not found' });
    }

    res.json({
      message: 'Feedback added successfully',
      performance
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({ message: 'Server error adding feedback' });
  }
};

module.exports = {
  getAthletes,
  getAthletePerformance,
  addFeedback
};
