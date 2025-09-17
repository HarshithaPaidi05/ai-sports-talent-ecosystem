const aiAnalysisService = require('../services/aiAnalysisService');
const TalentAssessment = require('../models/TalentAssessment');
const AthletePerformance = require('../models/AthletePerformance');
const User = require('../models/User');

// AI Video Analysis
const analyzeVideo = async (req, res) => {
  try {
    const { assessmentType = 'general' } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No video file provided' });
    }

    const videoPath = req.file.path;
    
    // Perform AI analysis
    const analysisResult = await aiAnalysisService.analyzeVideo(videoPath, assessmentType);
    
    if (!analysisResult.success) {
      return res.status(500).json({ message: 'AI analysis failed', error: analysisResult.error });
    }

    // Get movement patterns analysis
    const movementAnalysis = await aiAnalysisService.analyzeMovementPatterns(videoPath);
    
    // Get athlete's performance history for talent scoring
    const performanceHistory = await AthletePerformance.find({ athleteId: req.user._id }).sort({ createdAt: -1 });
    
    // Calculate talent score
    const talentScore = await aiAnalysisService.calculateTalentScore(performanceHistory, analysisResult.analysis);
    
    // Assess injury risk
    const injuryRisk = await aiAnalysisService.assessInjuryRisk(performanceHistory, movementAnalysis);
    
    // Create talent assessment record
    const assessment = new TalentAssessment({
      athleteId: req.user._id,
      assessmentType,
      videoUrl: `/uploads/${req.file.filename}`,
      aiAnalysis: {
        ...analysisResult.analysis,
        movementAnalysis,
        confidence: analysisResult.confidence
      },
      talentScore: {
        overall: talentScore.overallScore,
        category: talentScore.category,
        breakdown: talentScore.breakdown,
        recommendations: talentScore.recommendations
      },
      injuryRisk: {
        level: injuryRisk.riskLevel,
        score: injuryRisk.riskLevel === 'HIGH' ? 80 : injuryRisk.riskLevel === 'MEDIUM' ? 50 : 20,
        factors: injuryRisk.riskFactors,
        recommendations: injuryRisk.recommendations,
        alertLevel: injuryRisk.alertLevel
      },
      status: 'completed'
    });

    await assessment.save();

    res.json({
      message: 'Video analysis completed successfully',
      assessmentId: assessment._id,
      results: {
        aiAnalysis: analysisResult.analysis,
        movementAnalysis,
        talentScore,
        injuryRisk,
        confidence: analysisResult.confidence
      }
    });

  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ message: 'Server error during AI analysis' });
  }
};

// Get AI Assessment Results
const getAssessments = async (req, res) => {
  try {
    const { athleteId } = req.params;
    const targetAthleteId = athleteId || req.user._id;

    // Check permissions
    if (req.user.role === 'athlete' && targetAthleteId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const assessments = await TalentAssessment.find({ athleteId: targetAthleteId })
      .populate('athleteId', 'name email')
      .sort({ createdAt: -1 });

    res.json(assessments);
  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({ message: 'Server error fetching assessments' });
  }
};

// Generate Training Plan
const generateTrainingPlan = async (req, res) => {
  try {
    const { goals, duration = 4, sportCategory = 'general' } = req.body;
    const athleteId = req.params.athleteId || req.user._id;

    // Get athlete data
    const athlete = await User.findById(athleteId);
    const performanceHistory = await AthletePerformance.find({ athleteId }).sort({ createdAt: -1 });
    const latestAssessment = await TalentAssessment.findOne({ athleteId }).sort({ createdAt: -1 });

    const athleteData = {
      profile: athlete,
      performances: performanceHistory,
      assessment: latestAssessment
    };

    // Determine current level
    const currentLevel = latestAssessment?.talentScore?.category || 'Beginner';
    const levelMapping = {
      'Elite': 'elite',
      'High Potential': 'advanced',
      'Promising': 'intermediate',
      'Developing': 'intermediate',
      'Beginner': 'beginner'
    };

    // Generate AI training plan
    const trainingPlan = await aiAnalysisService.generateTrainingPlan(
      athleteData,
      goals || ['Improve overall fitness'],
      levelMapping[currentLevel] || 'beginner'
    );

    res.json({
      message: 'Training plan generated successfully',
      plan: trainingPlan,
      recommendations: latestAssessment?.talentScore?.recommendations || []
    });

  } catch (error) {
    console.error('Generate training plan error:', error);
    res.status(500).json({ message: 'Server error generating training plan' });
  }
};

// Standardized Fitness Tests
const getStandardizedTests = async (req, res) => {
  try {
    const tests = [
      {
        id: 'sprint-20m',
        name: '20m Sprint Test',
        description: 'Measures acceleration and speed over 20 meters',
        category: 'Speed',
        equipment: ['Stopwatch', 'Measuring tape', 'Cones'],
        instructions: [
          'Mark a 20-meter distance with cones',
          'Start in standing position behind starting line',
          'Sprint as fast as possible to finish line',
          'Record time in seconds'
        ],
        scoring: {
          elite: { male: '<2.8s', female: '<3.2s' },
          good: { male: '2.8-3.2s', female: '3.2-3.6s' },
          average: { male: '3.2-3.8s', female: '3.6-4.2s' },
          below: { male: '>3.8s', female: '>4.2s' }
        }
      },
      {
        id: 'vertical-jump',
        name: 'Vertical Jump Test',
        description: 'Measures explosive leg power',
        category: 'Power',
        equipment: ['Wall', 'Chalk', 'Measuring tape'],
        instructions: [
          'Stand sideways against wall',
          'Mark highest reach with chalk',
          'Jump vertically as high as possible',
          'Mark highest jump point',
          'Measure difference'
        ],
        scoring: {
          elite: { male: '>65cm', female: '>55cm' },
          good: { male: '55-65cm', female: '45-55cm' },
          average: { male: '45-55cm', female: '35-45cm' },
          below: { male: '<45cm', female: '<35cm' }
        }
      },
      {
        id: 'beep-test',
        name: 'Multi-Stage Fitness Test (Beep Test)',
        description: 'Measures cardiovascular endurance',
        category: 'Endurance',
        equipment: ['Audio player', 'Cones', 'Measuring tape'],
        instructions: [
          'Set up 20m course with cones',
          'Run between cones following audio beeps',
          'Speed increases each level',
          'Stop when you can no longer keep pace',
          'Record final level and shuttle number'
        ],
        scoring: {
          elite: { male: '>Level 15', female: '>Level 13' },
          good: { male: 'Level 12-15', female: 'Level 10-13' },
          average: { male: 'Level 8-12', female: 'Level 6-10' },
          below: { male: '<Level 8', female: '<Level 6' }
        }
      },
      {
        id: 'sit-reach',
        name: 'Sit and Reach Test',
        description: 'Measures lower back and hamstring flexibility',
        category: 'Flexibility',
        equipment: ['Sit and reach box or ruler'],
        instructions: [
          'Sit with legs straight and feet against box',
          'Place hands on top of each other',
          'Slowly reach forward as far as possible',
          'Hold for 2 seconds',
          'Measure distance reached'
        ],
        scoring: {
          elite: { male: '>15cm', female: '>20cm' },
          good: { male: '10-15cm', female: '15-20cm' },
          average: { male: '0-10cm', female: '5-15cm' },
          below: { male: '<0cm', female: '<5cm' }
        }
      },
      {
        id: 'push-up',
        name: 'Push-up Test',
        description: 'Measures upper body muscular endurance',
        category: 'Strength Endurance',
        equipment: ['None'],
        instructions: [
          'Start in standard push-up position',
          'Perform as many push-ups as possible',
          'Maintain proper form throughout',
          'Stop when form breaks down',
          'Record total number completed'
        ],
        scoring: {
          elite: { male: '>60', female: '>40' },
          good: { male: '45-60', female: '30-40' },
          average: { male: '25-45', female: '15-30' },
          below: { male: '<25', female: '<15' }
        }
      }
    ];

    res.json(tests);
  } catch (error) {
    console.error('Get standardized tests error:', error);
    res.status(500).json({ message: 'Server error fetching tests' });
  }
};

// Submit Test Results
const submitTestResults = async (req, res) => {
  try {
    const { testId, result, unit } = req.body;

    // Find or create assessment
    let assessment = await TalentAssessment.findOne({
      athleteId: req.user._id,
      assessmentType: 'comprehensive',
      status: { $in: ['pending', 'processing'] }
    });

    if (!assessment) {
      assessment = new TalentAssessment({
        athleteId: req.user._id,
        assessmentType: 'comprehensive',
        status: 'processing'
      });
    }

    // Add test result
    assessment.standardizedTests.push({
      testName: testId,
      result: {
        value: result,
        unit: unit,
        percentile: calculatePercentile(testId, result, req.user.profile?.gender || 'male')
      }
    });

    await assessment.save();

    res.json({
      message: 'Test result submitted successfully',
      assessmentId: assessment._id
    });

  } catch (error) {
    console.error('Submit test results error:', error);
    res.status(500).json({ message: 'Server error submitting test results' });
  }
};

// Helper function to calculate percentile (simplified)
function calculatePercentile(testId, result, gender) {
  // This is a simplified percentile calculation
  // In production, this would use actual population data
  const benchmarks = {
    'sprint-20m': {
      male: [2.5, 2.8, 3.2, 3.8, 4.5],
      female: [2.9, 3.2, 3.6, 4.2, 4.8]
    },
    'vertical-jump': {
      male: [70, 65, 55, 45, 35],
      female: [60, 55, 45, 35, 25]
    },
    'push-up': {
      male: [65, 60, 45, 25, 15],
      female: [45, 40, 30, 15, 8]
    }
  };

  const genderBenchmarks = benchmarks[testId]?.[gender];
  if (!genderBenchmarks) return 50;

  for (let i = 0; i < genderBenchmarks.length; i++) {
    const benchmark = genderBenchmarks[i];
    const percentile = 95 - (i * 20);

    if ((testId === 'sprint-20m' && result <= benchmark) || 
        (testId !== 'sprint-20m' && result >= benchmark)) {
      return percentile;
    }
  }

  return 5;
}

module.exports = {
  analyzeVideo,
  getAssessments,
  generateTrainingPlan,
  getStandardizedTests,
  submitTestResults
};
