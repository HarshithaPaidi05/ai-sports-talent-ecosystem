import axios from 'axios';

const API_BASE = 'http://localhost:5000';

class AIService {
  // AI Video Analysis
  async analyzeVideo(videoFile, assessmentType = 'general') {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('assessmentType', assessmentType);

    try {
      const response = await axios.post(`${API_BASE}/ai/analyze-video`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Video analysis failed' 
      };
    }
  }

  // Get AI Assessments
  async getAssessments(athleteId = null) {
    try {
      const url = athleteId ? 
        `${API_BASE}/ai/assessments/${athleteId}` : 
        `${API_BASE}/ai/assessments`;
      
      const response = await axios.get(url);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch assessments' 
      };
    }
  }

  // Generate Training Plan
  async generateTrainingPlan(athleteId = null, goals = [], duration = 4, sportCategory = 'general') {
    try {
      const url = athleteId ? 
        `${API_BASE}/ai/training-plan/${athleteId}` : 
        `${API_BASE}/ai/training-plan`;
      
      const response = await axios.post(url, {
        goals,
        duration,
        sportCategory
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to generate training plan' 
      };
    }
  }

  // Get Standardized Tests
  async getStandardizedTests() {
    try {
      const response = await axios.get(`${API_BASE}/ai/standardized-tests`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to fetch tests' 
      };
    }
  }

  // Submit Test Results
  async submitTestResults(testId, result, unit) {
    try {
      const response = await axios.post(`${API_BASE}/ai/submit-test-results`, {
        testId,
        result,
        unit
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to submit test results' 
      };
    }
  }

  // Helper method to get talent category color
  getTalentCategoryColor(category) {
    const colors = {
      'Elite': '#FFD700',
      'High Potential': '#C0392B',
      'Promising': '#E67E22',
      'Developing': '#F39C12',
      'Beginner': '#95A5A6'
    };
    return colors[category] || '#95A5A6';
  }

  // Helper method to get risk level color
  getRiskLevelColor(level) {
    const colors = {
      'LOW': '#27AE60',
      'MEDIUM': '#F39C12',
      'HIGH': '#E74C3C'
    };
    return colors[level] || '#95A5A6';
  }
}

export default new AIService();
