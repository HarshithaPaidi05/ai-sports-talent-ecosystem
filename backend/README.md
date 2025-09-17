# AI Sports Backend

Backend API for the AI-Powered Sports Talent Ecosystem.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-sports-app
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   NODE_ENV=development
   ```

3. Start MongoDB service

4. Start the server:
   ```bash
   npm run dev
   ```

## API Documentation

### Authentication Endpoints

#### POST /auth/signup
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "athlete"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "athlete"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "athlete"
  }
}
```

### Athlete Endpoints (Require Authentication + Athlete Role)

#### POST /athlete/upload
Upload training video.

**Headers:**
```
Authorization: Bearer jwt_token_here
Content-Type: multipart/form-data
```

**Form Data:**
- `video`: Video file (MP4, AVI, MOV, WMV, FLV)

#### GET /athlete/performance
Get athlete's performance data.

**Headers:**
```
Authorization: Bearer jwt_token_here
```

#### POST /athlete/performance
Create performance data.

**Headers:**
```
Authorization: Bearer jwt_token_here
Content-Type: application/json
```

**Request Body:**
```json
{
  "metrics": {
    "speed": 85,
    "stamina": 78,
    "strength": 92
  },
  "videoUrl": "/uploads/video-123.mp4"
}
```

### Coach Endpoints (Require Authentication + Coach Role)

#### GET /coach/athletes
Get all athletes.

#### GET /coach/athlete/:athleteId/performance
Get specific athlete's performance data.

#### PUT /coach/performance/:performanceId/feedback
Add feedback to athlete performance.

**Request Body:**
```json
{
  "feedback": "Great improvement in speed and stamina!"
}
```

### Admin Endpoints (Require Authentication + Admin Role)

#### GET /admin/users
Get all users.

#### DELETE /admin/users/:userId
Delete user.

#### PUT /admin/users/:userId/role
Update user role.

**Request Body:**
```json
{
  "role": "coach"
}
```

#### GET /admin/analytics
Get platform analytics.

## Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['athlete', 'coach', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

### AthletePerformance Model
```javascript
{
  athleteId: ObjectId (ref: User),
  videoUrl: String,
  metrics: {
    speed: Number (0-100),
    stamina: Number (0-100),
    strength: Number (0-100)
  },
  feedback: String,
  coachId: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

## Middleware

- **authMiddleware**: Validates JWT token
- **roleMiddleware**: Checks user role permissions
- **CORS**: Enables cross-origin requests from frontend

## File Upload

- Files uploaded to `/uploads` directory
- Maximum file size: 100MB
- Supported video formats: MP4, AVI, MOV, WMV, FLV
