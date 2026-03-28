# MindSet AI Frontend - API Integration

This document outlines the API integration implemented in the MindSet AI frontend application.

## Overview

The frontend now includes comprehensive API integration with proper error handling, loading states, and fallback functionality. The application can work both online (with API) and offline (with local fallbacks).

## API Service

### Location
`src/services/api.js`

### Features
- Centralized API service with singleton pattern
- Automatic JWT token management
- Error handling with user-friendly messages
- Request/response interceptors
- Timeout handling

### Configuration
Set your API URL in `.env` file:
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Chat
- `POST /chat/send` - Send message to AI
- `GET /chat/history` - Get chat history
- `GET /chat/conversations` - Get conversation list

### Mood Tracking
- `POST /mood/log` - Log mood entry
- `GET /mood/history` - Get mood history
- `GET /mood/analytics` - Get mood analytics

### Session Booking
- `POST /sessions/book` - Book a session
- `GET /sessions/upcoming` - Get upcoming sessions
- `GET /sessions/history` - Get session history
- `POST /sessions/:id/cancel` - Cancel session

### Counsellor Functions
- `GET /counsellor/requests` - Get student requests
- `PUT /counsellor/requests/:id` - Update request status
- `GET /counsellor/sessions` - Get counsellor sessions
- `GET /counsellor/analytics` - Get analytics data

### Resources
- `GET /resources` - Get resources (with optional category filter)
- `GET /resources/categories` - Get resource categories

### User Profile
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update user profile

### System
- `GET /health` - Health check

## Integration Points

### 1. Authentication System (`App.jsx`)
- Login/registration with API calls
- Token storage and management
- Session persistence
- Error handling for auth failures

### 2. Chat System (`App.jsx`, `SafeSpaceApp.jsx`)
- Real-time message sending to API
- Chat history loading
- Fallback to local responses if API fails
- Typing indicators and loading states

### 3. Mood Tracking (`App.jsx`)
- Mood logging with notes
- History retrieval
- Analytics loading
- Offline mood tracking capability

### 4. Session Booking (`App.jsx`)
- Session booking with API
- Request status updates
- Booking reference generation
- Error handling for booking failures

### 5. Resources (`App.jsx`)
- Dynamic resource loading
- Category filtering
- Offline resource fallbacks
- Loading states

### 6. Counsellor Dashboard (`App.jsx`)
- Student request management
- Analytics data loading
- Session management
- Request status updates

## Error Handling

All API calls include:
- Try-catch blocks for error handling
- User-friendly error messages
- Loading states during API calls
- Fallback to local data when API fails
- Automatic retry on certain errors

## Loading States

Each component with API integration shows:
- Loading spinners during API calls
- Disabled buttons during operations
- Progress indicators for data loading
- Skeleton states where appropriate

## Offline Support

The application gracefully degrades when the API is unavailable:
- Chat uses local AI responses
- Resources use static content
- Mood tracking stores locally
- Authentication shows appropriate errors

## Security Features

- JWT token management
- Automatic token refresh
- Secure storage in localStorage
- Request headers with authentication
- HTTPS enforcement in production

## Usage Examples

### Sending a Chat Message
```javascript
try {
  const response = await apiService.sendMessage("Hello, I need help");
  // Handle response
} catch (error) {
  // Handle error - fallback to local response
}
```

### Logging Mood
```javascript
try {
  await apiService.logMood({
    mood: "anxious",
    note: "Feeling stressed about exams",
    timestamp: new Date().toISOString()
  });
} catch (error) {
  // Handle error
}
```

### Booking Session
```javascript
try {
  const response = await apiService.bookSession({
    preferredDate: "2026-04-05",
    preferredTime: "2:00 PM",
    sessionType: "anxiety",
    message: "Need help with exam anxiety"
  });
} catch (error) {
  // Handle error
}
```

## Development Setup

1. Copy `.env.example` to `.env`
2. Set your API URL in `.env`
3. Ensure your backend API is running
4. Start the frontend development server

## Testing

The API integration can be tested by:
- Mocking the API service
- Using tools like MSW (Mock Service Worker)
- Testing error scenarios
- Verifying offline functionality

## Future Enhancements

- WebSocket integration for real-time chat
- File upload support
- Push notifications
- Caching strategies
- Request deduplication
- API rate limiting
