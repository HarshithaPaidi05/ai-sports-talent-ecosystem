const { Achievement, UserAchievement } = require('../models/Achievement');
const { Leaderboard } = require('../models/Community');
const User = require('../models/User');
const AthletePerformance = require('../models/AthletePerformance');

// Initialize default achievements
const initializeAchievements = async () => {
  const defaultAchievements = [
    {
      name: 'First Steps',
      description: 'Complete your first workout',
      category: 'milestone',
      icon: '👶',
      color: '#10B981',
      criteria: {
        type: 'total_sessions',
        threshold: 1
      },
      points: 10,
      rarity: 'common'
    },
    {
      name: 'Speed Demon',
      description: 'Achieve a speed score of 90 or higher',
      category: 'performance',
      icon: '⚡',
      color: '#F59E0B',
      criteria: {
        type: 'single_metric',
        metric: 'speed',
        threshold: 90,
        comparison: 'greater_than'
      },
      points: 50,
      rarity: 'rare'
    },
    {
      name: 'Consistency King',
      description: 'Complete workouts for 7 days in a row',
      category: 'consistency',
      icon: '👑',
      color: '#8B5CF6',
      criteria: {
        type: 'streak',
        threshold: 7,
        timeframe: 'daily'
      },
      points: 100,
      rarity: 'epic'
    },
    {
      name: 'Iron Will',
      description: 'Achieve a strength score of 95 or higher',
      category: 'performance',
      icon: '💪',
      color: '#EF4444',
      criteria: {
        type: 'single_metric',
        metric: 'strength',
        threshold: 95,
        comparison: 'greater_than'
      },
      points: 75,
      rarity: 'rare'
    },
    {
      name: 'Endurance Master',
      description: 'Achieve a stamina score of 95 or higher',
      category: 'performance',
      icon: '🏃',
      color: '#06B6D4',
      criteria: {
        type: 'single_metric',
        metric: 'stamina',
        threshold: 95,
        comparison: 'greater_than'
      },
      points: 75,
      rarity: 'rare'
    },
    {
      name: 'Perfect Balance',
      description: 'Score 80+ in all three metrics in a single session',
      category: 'performance',
      icon: '⚖️',
      color: '#84CC16',
      criteria: {
        type: 'custom',
        threshold: 80
      },
      points: 150,
      rarity: 'epic'
    },
    {
      name: 'Century Club',
      description: 'Complete 100 total workouts',
      category: 'milestone',
      icon: '💯',
      color: '#F97316',
      criteria: {
        type: 'total_sessions',
        threshold: 100
      },
      points: 500,
      rarity: 'legendary'
    },
    {
      name: 'Improvement Champion',
      description: 'Improve overall performance by 20% in a month',
      category: 'improvement',
      icon: '📈',
      color: '#EC4899',
      criteria: {
        type: 'improvement_percentage',
        threshold: 20,
        timeframe: 'monthly'
      },
      points: 200,
      rarity: 'epic'
    },
    {
      name: 'Social Butterfly',
      description: 'Receive 10 likes on forum posts',
      category: 'social',
      icon: '🦋',
      color: '#14B8A6',
      criteria: {
        type: 'custom',
        threshold: 10
      },
      points: 30,
      rarity: 'uncommon'
    },
    {
      name: 'Mentor',
      description: 'Complete 5 mentorship sessions',
      category: 'social',
      icon: '🧑‍🏫',
      color: '#6366F1',
      criteria: {
        type: 'custom',
        threshold: 5
      },
      points: 100,
      rarity: 'rare'
    }
  ];

  for (const achievementData of defaultAchievements) {
    try {
      await Achievement.findOneAndUpdate(
        { name: achievementData.name },
        achievementData,
        { upsert: true, new: true }
      );
    } catch (error) {
      console.log(`Achievement ${achievementData.name} already exists`);
    }
  }
};

// Get user achievements
const getUserAchievements = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;

    // Check permissions
    if (req.user.role === 'athlete' && userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const userAchievements = await UserAchievement.find({ userId })
      .populate('achievementId')
      .sort({ unlockedAt: -1 });

    const user = await User.findById(userId).select('gamification');

    res.json({
      achievements: userAchievements,
      stats: user.gamification,
      summary: {
        total: userAchievements.length,
        unlocked: userAchievements.filter(a => a.isUnlocked).length,
        totalPoints: user.gamification.totalPoints,
        level: user.gamification.level
      }
    });

  } catch (error) {
    console.error('Get user achievements error:', error);
    res.status(500).json({ message: 'Server error fetching achievements' });
  }
};

// Check and award achievements
const checkAchievements = async (userId) => {
  try {
    const user = await User.findById(userId);
    const performances = await AthletePerformance.find({ athleteId: userId }).sort({ createdAt: -1 });
    const achievements = await Achievement.find({ isActive: true });

    const newAchievements = [];

    for (const achievement of achievements) {
      const existingUserAchievement = await UserAchievement.findOne({
        userId,
        achievementId: achievement._id
      });

      if (existingUserAchievement?.isUnlocked) continue;

      const meetsRequirement = await checkAchievementCriteria(achievement, user, performances);

      if (meetsRequirement) {
        const userAchievement = await UserAchievement.findOneAndUpdate(
          { userId, achievementId: achievement._id },
          {
            userId,
            achievementId: achievement._id,
            isUnlocked: true,
            unlockedAt: new Date(),
            progress: {
              current: achievement.criteria.threshold,
              required: achievement.criteria.threshold,
              percentage: 100
            }
          },
          { upsert: true, new: true }
        ).populate('achievementId');

        // Award points and update user
        await User.findByIdAndUpdate(userId, {
          $inc: { 'gamification.totalPoints': achievement.points },
          $push: {
            'gamification.badges': {
              badgeId: achievement._id,
              earnedAt: new Date(),
              category: achievement.category
            }
          }
        });

        newAchievements.push(userAchievement);
      }
    }

    // Update user level based on total points
    await updateUserLevel(userId);

    return newAchievements;

  } catch (error) {
    console.error('Check achievements error:', error);
    return [];
  }
};

// Check achievement criteria
const checkAchievementCriteria = async (achievement, user, performances) => {
  const { criteria } = achievement;

  switch (criteria.type) {
    case 'total_sessions':
      return performances.length >= criteria.threshold;

    case 'single_metric':
      const latestPerformance = performances[0];
      if (!latestPerformance) return false;
      const metricValue = latestPerformance.metrics[criteria.metric];
      return criteria.comparison === 'greater_than' ? 
        metricValue >= criteria.threshold : 
        metricValue <= criteria.threshold;

    case 'streak':
      return user.gamification.streak.current >= criteria.threshold;

    case 'improvement_percentage':
      if (performances.length < 2) return false;
      const recent = performances.slice(0, 5);
      const older = performances.slice(-5);
      const recentAvg = calculateAverageScore(recent);
      const olderAvg = calculateAverageScore(older);
      const improvement = ((recentAvg - olderAvg) / olderAvg) * 100;
      return improvement >= criteria.threshold;

    case 'custom':
      return await checkCustomCriteria(achievement, user, performances);

    default:
      return false;
  }
};

// Check custom achievement criteria
const checkCustomCriteria = async (achievement, user, performances) => {
  const { name, criteria } = achievement;

  switch (name) {
    case 'Perfect Balance':
      const latestPerf = performances[0];
      if (!latestPerf) return false;
      const { speed, stamina, strength } = latestPerf.metrics;
      return speed >= criteria.threshold && 
             stamina >= criteria.threshold && 
             strength >= criteria.threshold;

    case 'Social Butterfly':
      // This would check forum post likes
      // For now, return false as we need to implement forum integration
      return false;

    case 'Mentor':
      // This would check mentorship sessions
      // For now, return false as we need to implement mentorship integration
      return false;

    default:
      return false;
  }
};

// Calculate average score
const calculateAverageScore = (performances) => {
  if (performances.length === 0) return 0;
  
  const total = performances.reduce((sum, perf) => {
    return sum + (perf.metrics.speed + perf.metrics.stamina + perf.metrics.strength) / 3;
  }, 0);
  
  return total / performances.length;
};

// Update user level
const updateUserLevel = async (userId) => {
  const user = await User.findById(userId);
  const points = user.gamification.totalPoints;

  // Level calculation: every 1000 points = 1 level
  const newLevel = Math.floor(points / 1000) + 1;

  if (newLevel > user.gamification.level) {
    await User.findByIdAndUpdate(userId, {
      'gamification.level': newLevel
    });
  }
};

// Get leaderboards
const getLeaderboards = async (req, res) => {
  try {
    const { type = 'global', category = 'points', period = 'all-time' } = req.query;

    let leaderboard = await Leaderboard.findOne({
      type,
      category,
      period,
      isActive: true
    }).populate('entries.userId', 'name profile.avatar');

    if (!leaderboard) {
      // Generate leaderboard if it doesn't exist
      leaderboard = await generateLeaderboard(type, category, period);
    }

    res.json(leaderboard);

  } catch (error) {
    console.error('Get leaderboards error:', error);
    res.status(500).json({ message: 'Server error fetching leaderboards' });
  }
};

// Generate leaderboard
const generateLeaderboard = async (type, category, period) => {
  try {
    let users;
    
    switch (category) {
      case 'points':
        users = await User.find({ role: 'athlete', isActive: true })
          .select('name profile.avatar gamification.totalPoints')
          .sort({ 'gamification.totalPoints': -1 })
          .limit(100);
        break;

      case 'achievements':
        users = await User.find({ role: 'athlete', isActive: true })
          .select('name profile.avatar gamification.badges')
          .sort({ 'gamification.badges': -1 })
          .limit(100);
        break;

      case 'performance':
        // This would calculate based on recent performance scores
        users = await User.aggregate([
          { $match: { role: 'athlete', isActive: true } },
          { $limit: 100 }
        ]);
        break;

      default:
        users = [];
    }

    const entries = users.map((user, index) => ({
      userId: user._id,
      rank: index + 1,
      score: category === 'points' ? user.gamification?.totalPoints || 0 : 
             category === 'achievements' ? user.gamification?.badges?.length || 0 : 0,
      change: 0 // This would be calculated based on previous period
    }));

    const leaderboard = new Leaderboard({
      name: `${type} ${category} ${period}`,
      type,
      category,
      period,
      entries,
      lastUpdated: new Date(),
      isActive: true
    });

    await leaderboard.save();
    return await leaderboard.populate('entries.userId', 'name profile.avatar');

  } catch (error) {
    console.error('Generate leaderboard error:', error);
    throw error;
  }
};

// Update user streak
const updateUserStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    const today = new Date().setHours(0, 0, 0, 0);
    const lastActive = user.gamification.streak.lastActiveDate ? 
      new Date(user.gamification.streak.lastActiveDate).setHours(0, 0, 0, 0) : 0;

    if (lastActive === today) {
      // Already active today
      return;
    }

    const yesterday = new Date(today - 24 * 60 * 60 * 1000);

    if (lastActive === yesterday.getTime()) {
      // Continuing streak
      const newStreak = user.gamification.streak.current + 1;
      await User.findByIdAndUpdate(userId, {
        'gamification.streak.current': newStreak,
        'gamification.streak.longest': Math.max(newStreak, user.gamification.streak.longest),
        'gamification.streak.lastActiveDate': new Date()
      });
    } else {
      // Starting new streak
      await User.findByIdAndUpdate(userId, {
        'gamification.streak.current': 1,
        'gamification.streak.lastActiveDate': new Date()
      });
    }

  } catch (error) {
    console.error('Update user streak error:', error);
  }
};

// Award points for activity
const awardPoints = async (req, res) => {
  try {
    const { activity, points = 10 } = req.body;
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, {
      $inc: { 'gamification.totalPoints': points }
    });

    // Update streak for workout activities
    if (activity === 'workout_completed') {
      await updateUserStreak(userId);
    }

    // Check for new achievements
    const newAchievements = await checkAchievements(userId);

    res.json({
      message: 'Points awarded successfully',
      pointsAwarded: points,
      newAchievements
    });

  } catch (error) {
    console.error('Award points error:', error);
    res.status(500).json({ message: 'Server error awarding points' });
  }
};

module.exports = {
  initializeAchievements,
  getUserAchievements,
  checkAchievements,
  getLeaderboards,
  updateUserStreak,
  awardPoints
};
