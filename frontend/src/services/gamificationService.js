import axios from 'axios';

const API_BASE = 'http://localhost:5000';

class GamificationService {
  // Get User Achievements
  async getUserAchievements(userId = null) {
    try {
      const url = userId ? 
        `${API_BASE}/gamification/achievements/${userId}` : 
        `${API_BASE}/gamification/achievements`;
      
      const response = await axios.get(url);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch achievements' 
      };
    }
  }

  // Get Leaderboards
  async getLeaderboards(type = 'global', category = 'points', period = 'all-time') {
    try {
      const response = await axios.get(`${API_BASE}/gamification/leaderboards`, {
        params: { type, category, period }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch leaderboards' 
      };
    }
  }

  // Award Points
  async awardPoints(activity, points = 10) {
    try {
      const response = await axios.post(`${API_BASE}/gamification/award-points`, {
        activity,
        points
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to award points' 
      };
    }
  }

  // Helper methods
  getRarityColor(rarity) {
    const colors = {
      'common': '#95A5A6',
      'uncommon': '#27AE60',
      'rare': '#3498DB',
      'epic': '#9B59B6',
      'legendary': '#F1C40F'
    };
    return colors[rarity] || '#95A5A6';
  }

  getRarityIcon(rarity) {
    const icons = {
      'common': '🥉',
      'uncommon': '🥈',
      'rare': '🥇',
      'epic': '💎',
      'legendary': '👑'
    };
    return icons[rarity] || '🏆';
  }

  getLevelRequirement(level) {
    return (level - 1) * 1000;
  }

  getProgressToNextLevel(currentPoints, currentLevel) {
    const nextLevelRequirement = this.getLevelRequirement(currentLevel + 1);
    const currentLevelRequirement = this.getLevelRequirement(currentLevel);
    const progressInLevel = currentPoints - currentLevelRequirement;
    const pointsToNextLevel = nextLevelRequirement - currentLevelRequirement;
    
    return {
      current: progressInLevel,
      required: pointsToNextLevel,
      percentage: Math.min(100, (progressInLevel / pointsToNextLevel) * 100)
    };
  }

  formatPoints(points) {
    if (points >= 1000000) {
      return `${(points / 1000000).toFixed(1)}M`;
    } else if (points >= 1000) {
      return `${(points / 1000).toFixed(1)}K`;
    }
    return points.toString();
  }
}

export default new GamificationService();
