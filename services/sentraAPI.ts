const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3000';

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
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<APIResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: {
          message: 'Network error occurred',
          code: 'NETWORK_ERROR'
        }
      };
    }
  }

  // Health endpoints
  async analyzeSymptoms(request: SymptomAnalysisRequest) {
    return this.request('/api/health/analyze-symptoms', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async processVoiceInput(request: VoiceInputRequest) {
    return this.request('/api/health/voice-input', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async generateClinicalReport(patientData: any, diagnosis: string, recommendations: string[]) {
    return this.request('/api/health/clinical-report', {
      method: 'POST',
      body: JSON.stringify({
        patientData,
        diagnosis,
        recommendations,
      }),
    });
  }

  // Vision endpoints
  async analyzeScene(request: SceneAnalysisRequest) {
    return this.request('/api/vision/analyze-scene', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async readText(request: OCRRequest) {
    return this.request('/api/vision/read-text', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async detectObstacles(imageData: string, userPosition?: { x: number; y: number }) {
    return this.request('/api/vision/detect-obstacles', {
      method: 'POST',
      body: JSON.stringify({
        imageData,
        userPosition: userPosition || { x: 0, y: 0 },
      }),
    });
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email: string, password: string, name: string, role?: string) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
  }

  // AI endpoints
  async generateContent(prompt: string, maxTokens?: number, temperature?: number) {
    return this.request('/api/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        maxTokens: maxTokens || 100,
        temperature: temperature || 0.7,
      }),
    });
  }

  async analyzeContent(text: string, analysisType?: string) {
    return this.request('/api/analyze', {
      method: 'POST',
      body: JSON.stringify({
        text,
        analysisType: analysisType || 'sentiment',
      }),
    });
  }
}

export const sentraAPI = new SentraAPI();