/**
 * Sentra Platform Configuration
 * Central configuration for API endpoints, environment settings, and feature flags
 */

export const API_CONFIG = {
  development: 'http://localhost:3002',
  production: 'https://sentra-2qi7.onrender.com'
} as const;

export const getBaseURL = () => {
  return process.env.NODE_ENV === 'production' 
    ? API_CONFIG.production 
    : API_CONFIG.development;
};

export const getAPIBase = () => {
  return `${getBaseURL()}/api`;
};

export const ENDPOINTS = {
  // Health endpoints
  health: {
    analyzeSymptoms: '/health/analyze-symptoms',
    voiceInput: '/health/voice-input',
    clinicalReport: '/health/clinical-report'
  },
  
  // Vision endpoints
  vision: {
    analyzeScene: '/vision/analyze-scene',
    readText: '/vision/read-text',
    detectObstacles: '/vision/detect-obstacles'
  },
  
  // AI endpoints
  ai: {
    generate: '/generate',
    analyze: '/analyze'
  },
  
  // Auth endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register'
  }
} as const;

export const FEATURE_FLAGS = {
  enableVoiceInput: true,
  enableImageUpload: true,
  enableOfflineMode: false,
  enableAnalytics: false
} as const;

export const APP_CONFIG = {
  name: 'SENTRA',
  version: '1.0.0',
  description: 'AI-Powered Healthcare & Accessibility Platform',
  supportEmail: 'support@sentra.ai',
  maxImageSize: 5 * 1024 * 1024, // 5MB
  maxSymptoms: 10,
  analysisTimeout: 30000 // 30 seconds
} as const;

export default {
  API_CONFIG,
  ENDPOINTS,
  FEATURE_FLAGS,
  APP_CONFIG,
  getBaseURL,
  getAPIBase
};
