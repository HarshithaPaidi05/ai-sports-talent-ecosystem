import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import AIAssessment from '../components/AIAssessment';
import GamificationPanel from '../components/GamificationPanel';
import aiService from '../services/aiService';
import gamificationService from '../services/gamificationService';

const AthleteDashboard = () => {
  const { user } = useAuth();
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [newMetrics, setNewMetrics] = useState({
    speed: 0,
    stamina: 0,
    strength: 0
  });
  const [assessments, setAssessments] = useState([]);
  const [showAIAssessment, setShowAIAssessment] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [trainingPlan, setTrainingPlan] = useState(null);

  useEffect(() => {
    fetchPerformances();
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const result = await aiService.getAssessments();
      if (result.success) {
        setAssessments(result.data);
      }
    } catch (error) {
      console.error('Error fetching assessments:', error);
    }
  };

  const handleAssessmentComplete = async (assessmentData) => {
    setShowAIAssessment(false);
    await fetchAssessments();
    
    // Award points for completing assessment
    await gamificationService.awardPoints('ai_assessment_completed', 50);
    
    alert('AI Assessment completed successfully! Check your talent score and recommendations.');
  };

  const generateTrainingPlan = async () => {
    try {
      const result = await aiService.generateTrainingPlan();
      if (result.success) {
        setTrainingPlan(result.data.plan);
        alert('Personalized training plan generated successfully!');
      } else {
        alert('Failed to generate training plan: ' + result.error);
      }
    } catch (error) {
      console.error('Error generating training plan:', error);
      alert('Error generating training plan');
    }
  };

  const fetchPerformances = async () => {
    try {
      const response = await axios.get('http://localhost:5000/athlete/performance');
      setPerformances(response.data);
    } catch (error) {
      console.error('Error fetching performances:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUploadVideo = async () => {
    if (!selectedFile) return;

    setUploadLoading(true);
    const formData = new FormData();
    formData.append('video', selectedFile);

    try {
      const response = await axios.post('http://localhost:5000/athlete/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      alert('Video uploaded successfully!');
      setSelectedFile(null);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading video');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleAddPerformance = async () => {
    try {
      await axios.post('http://localhost:5000/athlete/performance', {
        metrics: newMetrics
      });
      
      setNewMetrics({ speed: 0, stamina: 0, strength: 0 });
      fetchPerformances();
      
      // Award points for workout completion
      await gamificationService.awardPoints('workout_completed', 25);
      
      alert('Performance data added successfully!');
    } catch (error) {
      console.error('Error adding performance:', error);
      alert('Error adding performance data');
    }
  };

  // Prepare chart data
  const chartData = performances.map((perf, index) => ({
    session: `Session ${index + 1}`,
    speed: perf.metrics.speed,
    stamina: perf.metrics.stamina,
    strength: perf.metrics.strength,
    date: new Date(perf.createdAt).toLocaleDateString()
  }));

  // Prepare radar chart data for latest assessment
  const latestAssessment = assessments[0];
  const radarData = latestAssessment ? [
    { attribute: 'Speed', value: latestAssessment.aiAnalysis?.physicalAttributes?.speed || 0 },
    { attribute: 'Agility', value: latestAssessment.aiAnalysis?.physicalAttributes?.agility || 0 },
    { attribute: 'Strength', value: latestAssessment.aiAnalysis?.physicalAttributes?.strength || 0 },
    { attribute: 'Endurance', value: latestAssessment.aiAnalysis?.physicalAttributes?.endurance || 0 },
    { attribute: 'Flexibility', value: latestAssessment.aiAnalysis?.physicalAttributes?.flexibility || 0 },
    { attribute: 'Focus', value: latestAssessment.aiAnalysis?.mentalAttributes?.focus || 0 }
  ] : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Athlete Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {['overview', 'ai-assessment', 'training', 'achievements'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'overview' && '📊 Overview'}
                {tab === 'ai-assessment' && '🤖 AI Assessment'}
                {tab === 'training' && '🏋️ Training'}
                {tab === 'achievements' && '🏆 Achievements'}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Stats & Gamification */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Video Upload Section */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Training Video</h2>
                    <div className="space-y-4">
                      <div>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleFileSelect}
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                        />
                      </div>
                      <button
                        onClick={handleUploadVideo}
                        disabled={!selectedFile || uploadLoading}
                        className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploadLoading ? 'Uploading...' : 'Upload Video'}
                      </button>
                    </div>
                  </div>

                  {/* Add Performance Metrics */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Performance Data</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Speed (0-100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={newMetrics.speed}
                          onChange={(e) => setNewMetrics({...newMetrics, speed: parseInt(e.target.value)})}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Stamina (0-100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={newMetrics.stamina}
                          onChange={(e) => setNewMetrics({...newMetrics, stamina: parseInt(e.target.value)})}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Strength (0-100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={newMetrics.strength}
                          onChange={(e) => setNewMetrics({...newMetrics, strength: parseInt(e.target.value)})}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <button
                        onClick={handleAddPerformance}
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700"
                      >
                        Add Performance Data
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <GamificationPanel userId={user._id} compact={true} />
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Trends */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Trends</h2>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="session" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="speed" stroke="#ef4444" strokeWidth={2} />
                      <Line type="monotone" dataKey="stamina" stroke="#22c55e" strokeWidth={2} />
                      <Line type="monotone" dataKey="strength" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-center py-8">No performance data yet. Add some data to see your trends!</p>
                )}
              </div>

              {/* AI Assessment Radar */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Assessment Profile</h2>
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="attribute" />
                      <PolarRadiusAxis angle={0} domain={[0, 100]} />
                      <Radar
                        name="Attributes"
                        dataKey="value"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.6}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">Complete an AI assessment to see your profile!</p>
                    <button
                      onClick={() => setActiveTab('ai-assessment')}
                      className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
                    >
                      Start AI Assessment
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Talent Score & Recommendations */}
            {latestAssessment && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Latest AI Assessment Results</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div 
                      className="text-4xl font-bold mb-2"
                      style={{ color: aiService.getTalentCategoryColor(latestAssessment.talentScore?.category) }}
                    >
                      {latestAssessment.talentScore?.overall || 0}
                    </div>
                    <p className="text-sm text-gray-600">Talent Score</p>
                    <p className="text-lg font-medium text-gray-900">
                      {latestAssessment.talentScore?.category || 'N/A'}
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div 
                      className="text-2xl font-bold mb-2"
                      style={{ color: aiService.getRiskLevelColor(latestAssessment.injuryRisk?.level) }}
                    >
                      {latestAssessment.injuryRisk?.level || 'N/A'}
                    </div>
                    <p className="text-sm text-gray-600">Injury Risk</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {(latestAssessment.talentScore?.recommendations || []).slice(0, 3).map((rec, index) => (
                        <li key={index}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Assessment Tab */}
        {activeTab === 'ai-assessment' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AIAssessment onAssessmentComplete={handleAssessmentComplete} />
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Assessment History</h2>
                {assessments.length > 0 ? (
                  <div className="space-y-4">
                    {assessments.slice(0, 5).map((assessment) => (
                      <div key={assessment._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium text-gray-900 capitalize">
                            {assessment.assessmentType} Assessment
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(assessment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-center">
                            <div 
                              className="text-lg font-bold"
                              style={{ color: aiService.getTalentCategoryColor(assessment.talentScore?.category) }}
                            >
                              {assessment.talentScore?.overall || 0}
                            </div>
                            <p className="text-xs text-gray-600">Score</p>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium text-gray-900">
                              {assessment.talentScore?.category || 'N/A'}
                            </div>
                            <p className="text-xs text-gray-600">Category</p>
                          </div>
                          <div className="text-center">
                            <div 
                              className="text-sm font-medium"
                              style={{ color: aiService.getRiskLevelColor(assessment.injuryRisk?.level) }}
                            >
                              {assessment.injuryRisk?.level || 'N/A'}
                            </div>
                            <p className="text-xs text-gray-600">Risk</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No assessments yet. Complete your first AI assessment!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Training Tab */}
        {activeTab === 'training' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">AI-Generated Training Plan</h2>
                <button
                  onClick={generateTrainingPlan}
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
                >
                  Generate New Plan
                </button>
              </div>
              
              {trainingPlan ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-medium text-blue-900 mb-2">Plan Overview</h3>
                    <p className="text-blue-800">Duration: {trainingPlan.duration}</p>
                    <p className="text-blue-800">Frequency: {trainingPlan.frequency}</p>
                    <p className="text-blue-800">Focus: {trainingPlan.focus?.join(', ')}</p>
                  </div>
                  
                  {trainingPlan.weeks?.map((week, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">
                        Week {week.week}: {week.theme}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {week.sessions?.map((session, sessionIndex) => (
                          <div key={sessionIndex} className="bg-gray-50 p-3 rounded">
                            <h5 className="font-medium text-sm mb-1">Day {session.day}: {session.type}</h5>
                            <p className="text-xs text-gray-600 mb-2">{session.duration} • {session.intensity}</p>
                            <ul className="text-xs text-gray-700">
                              {session.exercises?.slice(0, 3).map((exercise, exerciseIndex) => (
                                <li key={exerciseIndex}>• {exercise}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  Generate your personalized AI training plan to get started!
                </p>
              )}
            </div>
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <div className="space-y-6">
            <GamificationPanel userId={user._id} compact={false} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AthleteDashboard;
