import React, { useState } from 'react';
import aiService from '../services/aiService';

const AIAssessment = ({ onAssessmentComplete }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [assessmentType, setAssessmentType] = useState('general');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const assessmentTypes = [
    { value: 'general', label: 'General Fitness Assessment' },
    { value: 'sprint', label: 'Speed & Sprint Analysis' },
    { value: 'endurance', label: 'Endurance Assessment' },
    { value: 'strength', label: 'Strength Analysis' }
  ];

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        setError('Please select a video file');
        return;
      }
      
      // Validate file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        setError('File size must be less than 100MB');
        return;
      }
      
      setSelectedFile(file);
      setError('');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a video file');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const result = await aiService.analyzeVideo(selectedFile, assessmentType);
      
      if (result.success) {
        onAssessmentComplete?.(result.data);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        🤖 AI Video Assessment
      </h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Assessment Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assessment Type
          </label>
          <select
            value={assessmentType}
            onChange={(e) => setAssessmentType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          >
            {assessmentTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Video Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Training Video
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="hidden"
              id="video-upload"
            />
            <label htmlFor="video-upload" className="cursor-pointer">
              <div className="flex flex-col items-center">
                <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <p className="text-lg font-medium text-gray-900">
                  {selectedFile ? selectedFile.name : 'Choose video file'}
                </p>
                <p className="text-sm text-gray-500">
                  MP4, AVI, MOV, WMV, FLV (max 100MB)
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Guidelines */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-blue-800 mb-2">
            📋 Recording Guidelines
          </h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Record in good lighting conditions</li>
            <li>• Keep the camera steady and at a good angle</li>
            <li>• Ensure you are clearly visible throughout the exercise</li>
            <li>• Perform the exercise with proper form</li>
            <li>• Duration: 30 seconds to 2 minutes optimal</li>
          </ul>
        </div>

        {/* Analyze Button */}
        <button
          onClick={handleAnalyze}
          disabled={!selectedFile || isAnalyzing}
          className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isAnalyzing ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Video...
            </>
          ) : (
            '🚀 Start AI Analysis'
          )}
        </button>
      </div>
    </div>
  );
};

export default AIAssessment;
