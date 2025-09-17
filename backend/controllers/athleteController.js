const multer = require('multer');
const path = require('path');
const AthletePerformance = require('../models/AthletePerformance');

// Configure multer for video uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|wmv|flv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

// Upload video
const uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file uploaded' });
    }

    const videoUrl = `/uploads/${req.file.filename}`;
    
    res.json({
      message: 'Video uploaded successfully',
      videoUrl
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server error during upload' });
  }
};

// Get athlete performance data
const getPerformance = async (req, res) => {
  try {
    const performances = await AthletePerformance.find({ athleteId: req.user._id })
      .populate('coachId', 'name')
      .sort({ createdAt: -1 });

    res.json(performances);
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({ message: 'Server error fetching performance data' });
  }
};

// Create performance data
const createPerformance = async (req, res) => {
  try {
    const { metrics, videoUrl } = req.body;

    const performance = new AthletePerformance({
      athleteId: req.user._id,
      videoUrl,
      metrics
    });

    await performance.save();
    
    res.status(201).json({
      message: 'Performance data created successfully',
      performance
    });
  } catch (error) {
    console.error('Create performance error:', error);
    res.status(500).json({ message: 'Server error creating performance data' });
  }
};

// Update performance data
const updatePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const { metrics, videoUrl } = req.body;

    const performance = await AthletePerformance.findOneAndUpdate(
      { _id: id, athleteId: req.user._id },
      { metrics, videoUrl },
      { new: true }
    );

    if (!performance) {
      return res.status(404).json({ message: 'Performance data not found' });
    }

    res.json({
      message: 'Performance data updated successfully',
      performance
    });
  } catch (error) {
    console.error('Update performance error:', error);
    res.status(500).json({ message: 'Server error updating performance data' });
  }
};

// Delete performance data
const deletePerformance = async (req, res) => {
  try {
    const { id } = req.params;

    const performance = await AthletePerformance.findOneAndDelete({
      _id: id,
      athleteId: req.user._id
    });

    if (!performance) {
      return res.status(404).json({ message: 'Performance data not found' });
    }

    res.json({ message: 'Performance data deleted successfully' });
  } catch (error) {
    console.error('Delete performance error:', error);
    res.status(500).json({ message: 'Server error deleting performance data' });
  }
};

module.exports = {
  upload,
  uploadVideo,
  getPerformance,
  createPerformance,
  updatePerformance,
  deletePerformance
};
