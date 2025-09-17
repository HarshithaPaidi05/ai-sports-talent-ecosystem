import axios from 'axios';

const API_BASE = 'http://localhost:5000';

class CommunityService {
  // Forum Management
  async getForumCategories() {
    try {
      const response = await axios.get(`${API_BASE}/community/forum/categories`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch forum categories' 
      };
    }
  }

  async getForumPosts(categoryId = null, page = 1, limit = 20, tags = null) {
    try {
      const params = { page, limit };
      if (categoryId) params.categoryId = categoryId;
      if (tags) params.tags = tags;

      const response = await axios.get(`${API_BASE}/community/forum/posts`, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch forum posts' 
      };
    }
  }

  async createForumPost(title, content, categoryId, tags = []) {
    try {
      const response = await axios.post(`${API_BASE}/community/forum/posts`, {
        title,
        content,
        categoryId,
        tags
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to create forum post' 
      };
    }
  }

  async replyToPost(postId, content) {
    try {
      const response = await axios.post(`${API_BASE}/community/forum/posts/${postId}/reply`, {
        content
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to reply to post' 
      };
    }
  }

  async togglePostLike(postId) {
    try {
      const response = await axios.post(`${API_BASE}/community/forum/posts/${postId}/like`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to toggle like' 
      };
    }
  }

  // Event Management
  async getEvents(type = null, category = null, status = 'open', upcoming = true) {
    try {
      const params = { status, upcoming: upcoming.toString() };
      if (type) params.type = type;
      if (category) params.category = category;

      const response = await axios.get(`${API_BASE}/community/events`, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch events' 
      };
    }
  }

  async createEvent(eventData) {
    try {
      const response = await axios.post(`${API_BASE}/community/events`, eventData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to create event' 
      };
    }
  }

  async registerForEvent(eventId) {
    try {
      const response = await axios.post(`${API_BASE}/community/events/${eventId}/register`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to register for event' 
      };
    }
  }

  // Mentorship Management
  async getMentorshipPrograms(role = null, status = null) {
    try {
      const params = {};
      if (role) params.role = role;
      if (status) params.status = status;

      const response = await axios.get(`${API_BASE}/community/mentorship`, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch mentorship programs' 
      };
    }
  }

  async getAvailableMentors(sport = null, experience = null) {
    try {
      const params = {};
      if (sport) params.sport = sport;
      if (experience) params.experience = experience;

      const response = await axios.get(`${API_BASE}/community/mentorship/mentors`, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch mentors' 
      };
    }
  }

  async requestMentorship(mentorId, program = 'general', goals = []) {
    try {
      const response = await axios.post(`${API_BASE}/community/mentorship/request`, {
        mentorId,
        program,
        goals
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to request mentorship' 
      };
    }
  }

  async respondToMentorshipRequest(mentorshipId, action, message = '') {
    try {
      const response = await axios.post(`${API_BASE}/community/mentorship/${mentorshipId}/respond`, {
        action,
        message
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to respond to mentorship request' 
      };
    }
  }

  async addMentorshipSession(mentorshipId, sessionData) {
    try {
      const response = await axios.post(`${API_BASE}/community/mentorship/${mentorshipId}/session`, sessionData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to add mentorship session' 
      };
    }
  }

  // Helper methods
  formatEventDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getEventTypeIcon(type) {
    const icons = {
      'competition': '🏆',
      'training-camp': '🏕️',
      'workshop': '🛠️',
      'webinar': '💻',
      'challenge': '⚡'
    };
    return icons[type] || '📅';
  }

  getEventStatusColor(status) {
    const colors = {
      'draft': '#95A5A6',
      'open': '#27AE60',
      'closed': '#E74C3C',
      'ongoing': '#F39C12',
      'completed': '#3498DB',
      'cancelled': '#E74C3C'
    };
    return colors[status] || '#95A5A6';
  }

  getMentorshipStatusColor(status) {
    const colors = {
      'pending': '#F39C12',
      'active': '#27AE60',
      'paused': '#E67E22',
      'completed': '#3498DB',
      'cancelled': '#E74C3C'
    };
    return colors[status] || '#95A5A6';
  }
}

export default new CommunityService();
