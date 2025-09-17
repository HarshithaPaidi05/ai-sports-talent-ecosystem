const User = require('../models/User');
const AthletePerformance = require('../models/AthletePerformance');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Don't allow admin to delete themselves
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Also delete athlete performance data if user was an athlete
    if (user.role === 'athlete') {
      await AthletePerformance.deleteMany({ athleteId: userId });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

// Update user role
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['athlete', 'coach', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User role updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error updating user role' });
  }
};

// Get platform analytics
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const athletes = await User.countDocuments({ role: 'athlete' });
    const coaches = await User.countDocuments({ role: 'coach' });
    const admins = await User.countDocuments({ role: 'admin' });
    const totalPerformances = await AthletePerformance.countDocuments();

    // Get recent performance data for chart
    const recentPerformances = await AthletePerformance.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('athleteId', 'name');

    res.json({
      stats: {
        totalUsers,
        athletes,
        coaches,
        admins,
        totalPerformances
      },
      recentPerformances
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getAnalytics
};
