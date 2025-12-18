# Sentra Frontend - Multimodal AI Health & Vision

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set environment variables:**
   - Update `.env.local` with your Gemini API key
   - Backend URL is set to `http://localhost:3000` by default

3. **Start the frontend:**
   ```bash
   npm run dev
   ```

4. **Start your backend server** (in separate terminal):
   Make sure your Sentra backend is running on `http://localhost:3000`

## Features

### Sentra Health
- **Multimodal Clinical Intake**: Text, voice, and image input
- **Symptom Analysis**: AI-powered diagnostic reasoning
- **Risk Assessment**: Probabilistic diagnosis with confidence scores
- **Clinical Reports**: Structured medical documentation

### Sentra Vision
- **Scene Analysis**: Real-time environment understanding
- **Obstacle Detection**: Safety alerts and navigation assistance
- **OCR Text Reading**: Extract and read text from images
- **Audio Narration**: Accessibility-first design for visually impaired users

## API Integration

The frontend connects to your Sentra backend API endpoints:

- `/api/health/analyze-symptoms` - Symptom analysis
- `/api/health/voice-input` - Voice processing
- `/api/vision/analyze-scene` - Scene understanding
- `/api/vision/read-text` - OCR functionality
- `/api/auth/login` - User authentication

## Testing

Use the "Backend API Test" component on the landing page to verify connectivity with your backend server.

## Architecture

```
Frontend (React/TypeScript)
├── Views/
│   ├── LandingView - Main navigation
│   ├── HealthView - Clinical interface
│   └── VisionView - Accessibility interface
├── Services/
│   ├── sentraAPI - Backend integration
│   └── geminiService - Direct AI (fallback)
└── Components/
    ├── AuthModal - User authentication
    └── BackendTest - API connectivity test
```

## Hackathon Notes

- Frontend is ready for demo
- Backend integration implemented
- Accessibility features included
- High-contrast design for vision impaired users
- Real-time camera integration for vision features