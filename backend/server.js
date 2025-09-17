const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/athlete', require('./routes/athlete'));
app.use('/coach', require('./routes/coach'));
app.use('/admin', require('./routes/admin'));
app.use('/ai', require('./routes/ai'));
app.use('/gamification', require('./routes/gamification'));
app.use('/community', require('./routes/community'));

// Health check route
app.get('/health', (req, res) => {
  res.json({ message: 'AI Sports App Backend is running!' });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large' });
    }
  }
  
  res.status(500).json({ message: 'Something went wrong!' });
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    console.log('Starting server without MongoDB...');
  });

// Initialize enhanced features
const initializeEnhancedFeatures = async () => {
  try {
    // Initialize default achievements
    const { initializeAchievements } = require('./controllers/gamificationController');
    await initializeAchievements();
    
    // Initialize default forum categories
    const { ForumCategory } = require('./models/Community');
    const defaultCategories = [
      { name: 'General Discussion', description: 'General sports and fitness discussions', icon: '💬', color: '#3B82F6' },
      { name: 'Training Tips', description: 'Share and discover training techniques', icon: '💪', color: '#10B981' },
      { name: 'Nutrition', description: 'Nutrition advice and healthy eating', icon: '🥗', color: '#F59E0B' },
      { name: 'Mental Health', description: 'Mental wellness and sports psychology', icon: '🧠', color: '#8B5CF6' },
      { name: 'Equipment', description: 'Sports equipment reviews and recommendations', icon: '⚽', color: '#EF4444' },
      { name: 'Success Stories', description: 'Share your achievements and inspire others', icon: '🏆', color: '#06B6D4' }
    ];
    
    for (const category of defaultCategories) {
      await ForumCategory.findOneAndUpdate(
        { name: category.name },
        category,
        { upsert: true, new: true }
      );
    }
    
    console.log('Enhanced features initialized successfully');
  } catch (error) {
    console.error('Error initializing enhanced features:', error);
  }
};

// Start server regardless of MongoDB connection
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Backend URL: http://localhost:${PORT}`);
  console.log('Frontend should be accessible at http://localhost:5173');
  
  // Initialize enhanced features after server starts
  await initializeEnhancedFeatures();
});

module.exports = app;
