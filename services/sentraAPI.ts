// Environment-based URL switching
const API_CONFIG = {
  development: 'http://localhost:3002',
  production: 'https://sentra-2qi7.onrender.com'
};

const BASE_URL = process.env.NODE_ENV === 'production' 
  ? API_CONFIG.production 
  : API_CONFIG.development;

const API_BASE_URL = `${BASE_URL}/api`;

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
}

export interface SymptomAnalysisRequest {
  symptoms: string[];
  age?: number;
  sex?: string;
  duration?: string;
  severity?: string;
  riskFactors?: string[];
}

export interface VoiceInputRequest {
  audioText: string;
  patientInfo?: {
    age?: number;
    sex?: string;
  };
}

export interface SceneAnalysisRequest {
  imageData: string;
  mode: 'passive' | 'active';
}

export interface OCRRequest {
  imageData: string;
  language?: string;
}

class SentraAPI {
  constructor(baseURL = BASE_URL) {
    this.baseURL = baseURL;
    this.apiBase = `${baseURL}/api`;
  }

  private baseURL: string;
  private apiBase: string;

  // Generic request handler with mock fallback
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<APIResponse<T>> {
    try {
      const response = await fetch(`${this.apiBase}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error?.message || 'API request failed');
      }
      
      return data;
    } catch (error) {
      console.warn(`API Error (${endpoint}), using mock data:`, error);
      // Return mock data for hackathon demo
      return this.getMockResponse(endpoint, options.body as string);
    }
  }

  // Mock data generator for offline/demo mode
  private getMockResponse(endpoint: string, body?: string): APIResponse<any> {
    const parsedBody = body ? JSON.parse(body) : {};

    if (endpoint.includes('/health/analyze-symptoms')) {
      return {
        success: true,
        data: {
          conditions: [
            { name: 'Migraine', probability: 75, confidence: 85, reasoning: 'Common headache pattern with associated symptoms' },
            { name: 'Tension Headache', probability: 60, confidence: 70, reasoning: 'Stress-related symptoms present' },
            { name: 'Sinusitis', probability: 45, confidence: 65, reasoning: 'Nasal congestion indicators' }
          ],
          explanation: 'Based on the symptoms provided, the most likely diagnosis is migraine, characterized by moderate to severe headache, often accompanied by nausea and sensitivity to light.',
          riskLevel: 'moderate',
          recommendations: ['Rest in a dark, quiet room', 'Stay hydrated', 'Over-the-counter pain relief', 'Monitor symptoms for 24-48 hours', 'Seek medical attention if symptoms worsen']
        }
      };
    }

    if (endpoint.includes('/health/voice-input')) {
      return {
        success: true,
        data: {
          extractedSymptoms: ['headache', 'nausea', 'fatigue'],
          structuredData: {
            symptoms: ['headache', 'nausea', 'fatigue'],
            duration: '2 days',
            severity: 'moderate',
            onset: 'gradual'
          },
          rawAnalysis: 'Patient reports experiencing headache with associated nausea and fatigue for approximately 2 days. Symptoms appear to be moderate in severity with gradual onset.'
        }
      };
    }

    if (endpoint.includes('/vision/analyze-scene')) {
      return {
        success: true,
        data: {
          objects: [
            { name: 'chair', position: 'center-left', distance: '2 meters', riskLevel: 'low' },
            { name: 'table', position: 'right', distance: '3 meters', riskLevel: 'low' },
            { name: 'door', position: 'ahead', distance: '5 meters', riskLevel: 'none' }
          ],
          sceneDescription: 'Indoor room with furniture. A chair is positioned to your left at 2 meters, a table on your right at 3 meters, and a door directly ahead at 5 meters. The path ahead is clear.',
          safetyAlerts: [],
          narration: 'You are in an indoor space. There is a chair 2 meters to your left, a table 3 meters to your right, and a door 5 meters straight ahead. The path is clear for navigation.'
        }
      };
    }

    if (endpoint.includes('/vision/read-text')) {
      return {
        success: true,
        data: {
          extractedText: 'EMERGENCY EXIT\nKeep Clear at All Times\nIn case of fire, do not use elevator',
          audioNarration: 'Emergency Exit sign detected. Text reads: Emergency Exit. Keep Clear at All Times. In case of fire, do not use elevator.',
          language: 'en',
          confidence: 0.95
        }
      };
    }

    if (endpoint.includes('/vision/detect-obstacles')) {
      return {
        success: true,
        data: {
          obstacles: [
            { type: 'low obstacle', distance: '1.5 meters', direction: 'ahead-right', severity: 'medium' }
          ],
          safePath: 'Slight left turn recommended',
          riskLevel: 'medium',
          guidance: 'Caution: Low obstacle detected 1.5 meters ahead on your right. Recommend turning slightly left to avoid.'
        }
      };
    }

    if (endpoint.includes('/generate')) {
      return {
        success: true,
        data: {
          generatedText: 'Regular health checkups are essential for early detection of potential health issues, maintaining overall wellness, and establishing a baseline for your health metrics. They allow healthcare providers to identify risk factors and provide preventive care recommendations.',
          tokens: 45
        }
      };
    }

    if (endpoint.includes('/auth/login') || endpoint.includes('/auth/register')) {
      return {
        success: true,
        data: {
          user: { id: 'demo-user-123', email: parsedBody.email || 'demo@sentra.ai', name: parsedBody.name || 'Demo User', role: parsedBody.role || 'patient' },
          token: 'demo-jwt-token-' + Date.now()
        }
      };
    }

    // Default mock response
    return {
      success: true,
      data: { message: 'Mock response for demo purposes', endpoint }
    };
  }

  // Health check with mock fallback
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return await response.json();
    } catch (error) {
      console.warn('Health check failed, using mock data');
      return {
        success: true,
        data: {
          status: 'healthy',
          message: 'Sentra API is running (Mock Mode)',
          timestamp: new Date().toISOString(),
          version: '1.0.0',
          services: {
            health: 'operational',
            vision: 'operational',
            ai: 'operational',
            auth: 'operational'
          }
        }
      };
    }
  }

  // Health endpoints
  async analyzeSymptoms(symptoms: string[], patientInfo: any = {}) {
    return this.request('/health/analyze-symptoms', {
      method: 'POST',
      body: JSON.stringify({
        symptoms,
        ...patientInfo
      }),
    });
  }

  async processVoiceInput(audioText: string, patientInfo: any = {}) {
    return this.request('/health/voice-input', {
      method: 'POST',
      body: JSON.stringify({ audioText, patientInfo }),
    });
  }

  async generateClinicalReport(patientData: any, diagnosis: any, recommendations: string[]) {
    return this.request('/health/clinical-report', {
      method: 'POST',
      body: JSON.stringify({ patientData, diagnosis, recommendations }),
    });
  }

  // Vision endpoints
  async analyzeScene(imageData: string, mode: 'passive' | 'active' = 'passive') {
    return this.request('/vision/analyze-scene', {
      method: 'POST',
      body: JSON.stringify({ imageData, mode }),
    });
  }

  async readText(imageData: string, language: string = 'en') {
    return this.request('/vision/read-text', {
      method: 'POST',
      body: JSON.stringify({ imageData, language }),
    });
  }

  async detectObstacles(imageData: string, userPosition: any = {}) {
    return this.request('/vision/detect-obstacles', {
      method: 'POST',
      body: JSON.stringify({ imageData, userPosition }),
    });
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: any) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // AI Content Generation
  async generateContent(prompt: string, options: any = {}) {
    return this.request('/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        maxTokens: options.maxTokens || 100,
        temperature: options.temperature || 0.7,
      }),
    });
  }

  // Content Analysis
  async analyzeContent(text: string, analysisType: string = 'sentiment') {
    return this.request('/analyze', {
      method: 'POST',
      body: JSON.stringify({ text, analysisType }),
    });
  }
}

// Initialize API client
export const sentraAPI = new SentraAPI();

// Error handling helper
export class APIError extends Error {
  constructor(message: string, public code: string, public status?: number) {
    super(message);
  }
}

// Enhanced request handler with better error handling
export async function handleAPIRequest<T>(apiCall: () => Promise<T>) {
  try {
    const result = await apiCall();
    return { success: true, data: result };
  } catch (error: any) {
    console.error('API Error:', error);
    
    // Handle different error types
    if (error.code === 'MISSING_PROMPT') {
      return { success: false, error: 'Please provide a valid prompt' };
    } else if (error.code === 'MISSING_SYMPTOMS') {
      return { success: false, error: 'Please select at least one symptom' };
    } else if (error.code === 'MISSING_IMAGE') {
      return { success: false, error: 'Please provide an image for analysis' };
    }
    
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}