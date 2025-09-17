import React, { useState, useEffect } from 'react';
import gamificationService from '../services/gamificationService';

const GamificationPanel = ({ userId, compact = false }) => {
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGamificationData();
  }, [userId]);

  const fetchGamificationData = async () => {
    setLoading(true);
    try {
      const result = await gamificationService.getUserAchievements(userId);
      if (result.success) {
        setAchievements(result.data.achievements || []);
        setStats(result.data.stats || {});
      }
    } catch (error) {
      console.error('Error fetching gamification data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  const recentAchievements = achievements
    .filter(a => a.isUnlocked)
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
    .slice(0, compact ? 3 : 6);

  const progressToNextLevel = stats ? 
    gamificationService.getProgressToNextLevel(stats.totalPoints, stats.level) : 
    { current: 0, required: 1000, percentage: 0 };

  if (compact) {
    return (
      <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg p-4 text-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold">Level {stats?.level || 1}</h3>
            <p className="text-sm opacity-90">
              {gamificationService.formatPoints(stats?.totalPoints || 0)} points
            </p>
          </div>
          <div className="text-2xl">
            {stats?.level >= 10 ? '👑' : stats?.level >= 5 ? '🏆' : '⭐'}
          </div>
        </div>
        
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span>Progress to Level {(stats?.level || 1) + 1}</span>
            <span>{Math.round(progressToNextLevel.percentage)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${progressToNextLevel.percentage}%` }}
            ></div>
          </div>
        </div>

        {recentAchievements.length > 0 && (
          <div className="flex space-x-1">
            {recentAchievements.map((achievement, index) => (
              <div 
                key={achievement._id} 
                className="text-lg"
                title={achievement.achievementId?.name}
              >
                {achievement.achievementId?.icon || '🏆'}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        🎮 Achievements & Progress
      </h2>

      {/* Level and Points */}
      <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg p-4 text-white mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold">Level {stats?.level || 1}</h3>
            <p className="opacity-90">
              {gamificationService.formatPoints(stats?.totalPoints || 0)} total points
            </p>
          </div>
          <div className="text-4xl">
            {stats?.level >= 10 ? '👑' : stats?.level >= 5 ? '🏆' : '⭐'}
          </div>
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>Progress to Level {(stats?.level || 1) + 1}</span>
            <span>{Math.round(progressToNextLevel.percentage)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3">
            <div 
              className="bg-white rounded-full h-3 transition-all duration-300"
              style={{ width: `${progressToNextLevel.percentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs mt-1 opacity-80">
            <span>{gamificationService.formatPoints(progressToNextLevel.current)}</span>
            <span>{gamificationService.formatPoints(progressToNextLevel.required)}</span>
          </div>
        </div>
      </div>

      {/* Streak */}
      {stats?.streak && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-orange-800">Current Streak</h4>
              <p className="text-2xl font-bold text-orange-600">
                🔥 {stats.streak.current} days
              </p>
            </div>
            <div className="text-right text-sm text-orange-600">
              <p>Best: {stats.streak.longest} days</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Achievements */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Recent Achievements</h3>
        {recentAchievements.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentAchievements.map((achievement) => (
              <div 
                key={achievement._id}
                className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ 
                      backgroundColor: gamificationService.getRarityColor(achievement.achievementId?.rarity) + '20',
                      color: gamificationService.getRarityColor(achievement.achievementId?.rarity)
                    }}
                  >
                    {achievement.achievementId?.icon || '🏆'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">
                      {achievement.achievementId?.name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {achievement.achievementId?.description}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span 
                        className="inline-block px-2 py-1 text-xs rounded"
                        style={{
                          backgroundColor: gamificationService.getRarityColor(achievement.achievementId?.rarity) + '20',
                          color: gamificationService.getRarityColor(achievement.achievementId?.rarity)
                        }}
                      >
                        {gamificationService.getRarityIcon(achievement.achievementId?.rarity)} {achievement.achievementId?.rarity}
                      </span>
                      <span className="text-xs text-gray-500">
                        +{achievement.achievementId?.points} pts
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            Complete activities to earn your first achievements! 🏆
          </p>
        )}
      </div>
    </div>
  );
};

export default GamificationPanel;
