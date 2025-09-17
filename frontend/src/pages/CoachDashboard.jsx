import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const CoachDashboard = () => {
  const { user } = useAuth();
  const [athletes, setAthletes] = useState([]);
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [athletePerformances, setAthletePerformances] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [selectedPerformance, setSelectedPerformance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAthletes();
  }, []);

  const fetchAthletes = async () => {
    try {
      const response = await axios.get('http://localhost:5000/coach/athletes');
      setAthletes(response.data);
    } catch (error) {
      console.error('Error fetching athletes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAthletePerformance = async (athleteId) => {
    try {
      const response = await axios.get(`http://localhost:5000/coach/athlete/${athleteId}/performance`);
      setAthletePerformances(response.data);
    } catch (error) {
      console.error('Error fetching athlete performance:', error);
    }
  };

  const handleAthleteSelect = (athlete) => {
    setSelectedAthlete(athlete);
    fetchAthletePerformance(athlete._id);
    setSelectedPerformance(null);
    setFeedback('');
  };

  const handleAddFeedback = async () => {
    if (!selectedPerformance || !feedback.trim()) return;

    try {
      await axios.put(`http://localhost:5000/coach/performance/${selectedPerformance._id}/feedback`, {
        feedback
      });
      
      alert('Feedback added successfully!');
      setFeedback('');
      fetchAthletePerformance(selectedAthlete._id);
    } catch (error) {
      console.error('Error adding feedback:', error);
      alert('Error adding feedback');
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Coach Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Athletes List */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Athletes</h2>
            {athletes.length > 0 ? (
              <div className="space-y-2">
                {athletes.map((athlete) => (
                  <div
                    key={athlete._id}
                    onClick={() => handleAthleteSelect(athlete)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedAthlete?._id === athlete._id
                        ? 'bg-primary-100 border-2 border-primary-500'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900">{athlete.name}</h3>
                    <p className="text-sm text-gray-600">{athlete.email}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No athletes found</p>
            )}
          </div>

          {/* Athlete Performance */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedAthlete ? `${selectedAthlete.name}'s Performance` : 'Select an Athlete'}
            </h2>
            {selectedAthlete ? (
              athletePerformances.length > 0 ? (
                <div className="space-y-3">
                  {athletePerformances.map((perf) => (
                    <div
                      key={perf._id}
                      onClick={() => setSelectedPerformance(perf)}
                      className={`p-4 rounded-lg cursor-pointer transition-colors ${
                        selectedPerformance?._id === perf._id
                          ? 'bg-blue-100 border-2 border-blue-500'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm text-gray-600">
                            {new Date(perf.createdAt).toLocaleDateString()}
                          </p>
                          <div className="mt-2 space-y-1">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Speed:</span>
                              <span className="text-sm font-medium">{perf.metrics.speed}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Stamina:</span>
                              <span className="text-sm font-medium">{perf.metrics.stamina}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Strength:</span>
                              <span className="text-sm font-medium">{perf.metrics.strength}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {perf.feedback && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-sm text-green-600 font-medium">Feedback given ✓</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No performance data available</p>
              )
            ) : (
              <p className="text-gray-500 text-center py-4">Select an athlete to view their performance</p>
            )}
          </div>

          {/* Feedback Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Feedback</h2>
            {selectedPerformance ? (
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Selected Performance</h3>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(selectedPerformance.createdAt).toLocaleDateString()}
                  </p>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Speed:</span>
                      <span className="text-sm font-medium">{selectedPerformance.metrics.speed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Stamina:</span>
                      <span className="text-sm font-medium">{selectedPerformance.metrics.stamina}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Strength:</span>
                      <span className="text-sm font-medium">{selectedPerformance.metrics.strength}</span>
                    </div>
                  </div>
                  {selectedPerformance.feedback && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600">Current Feedback:</p>
                      <p className="text-sm text-gray-900 mt-1">{selectedPerformance.feedback}</p>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {selectedPerformance.feedback ? 'Update Feedback' : 'Add Feedback'}
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter your feedback for this performance..."
                  />
                </div>
                
                <button
                  onClick={handleAddFeedback}
                  disabled={!feedback.trim()}
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {selectedPerformance.feedback ? 'Update Feedback' : 'Add Feedback'}
                </button>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">Select a performance to add feedback</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoachDashboard;
