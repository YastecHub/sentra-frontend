
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const geminiService = {
  async getHealthAnalysis(symptoms: string, history: string, images: string[]): Promise<any> {
    const ai = getAI();
    const prompt = `
      You are Sentra Health, an AI Clinical reasoning system.
      Input Symptoms: ${symptoms}
      Medical History: ${history}
      
      Perform clinical reasoning:
      1. Extract structured clinical facts (Layer 2: symptoms, duration, severity, age, sex, risk_factors, red_flags).
      2. Provide a probabilistic differential diagnosis with confidence scores (0-1).
      3. Identify any red flags or emergency indicators.
      4. Suggest next steps and clinician notes.
      
      Return as JSON matching the requested schema.
    `;

    const contents: any[] = [{ text: prompt }];
    images.forEach(img => {
      contents.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: img.split(',')[1]
        }
      });
    });

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: contents.map(c => typeof c === 'string' ? { text: c } : c) },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              facts: {
                type: Type.OBJECT,
                properties: {
                  symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  duration: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  age: { type: Type.INTEGER },
                  sex: { type: Type.STRING },
                  riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
                  redFlags: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              },
              report: {
                type: Type.OBJECT,
                properties: {
                  differentialDiagnosis: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        condition: { type: Type.STRING },
                        probability: { type: Type.NUMBER },
                        reasoning: { type: Type.STRING }
                      },
                      required: ["condition", "probability", "reasoning"]
                    }
                  },
                  riskLevel: { type: Type.STRING, description: "LOW, MODERATE, HIGH, CRITICAL" },
                  suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  clinicianNotes: { type: Type.STRING }
                },
                required: ["differentialDiagnosis", "riskLevel", "suggestedNextSteps", "clinicianNotes"]
              }
            }
          }
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Gemini Health Error:", error);
      throw error;
    }
  },

  async analyzeScene(imageData: string, mode: 'passive' | 'active' | 'ocr'): Promise<any> {
    const ai = getAI();
    let prompt = "";
    
    if (mode === 'passive') {
      prompt = "You are Sentra Vision in Passive Mode. Describe the scene briefly for a visually impaired user. Focus on immediate hazards and significant changes.";
    } else if (mode === 'active') {
      prompt = "You are Sentra Vision in Active Mode. The user wants to know 'What is in front of me?'. Provide a detailed spatial description of objects and people.";
    } else if (mode === 'ocr') {
      prompt = "You are Sentra Vision in OCR Mode. Read all text, labels, or signs visible in the image. If it's medicine or food, explain dosage or ingredients clearly.";
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/jpeg', data: imageData.split(',')[1] } }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              hazards: { type: Type.ARRAY, items: { type: Type.STRING } },
              objects: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["description", "hazards", "objects"]
          }
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Gemini Vision Error:", error);
      throw error;
    }
  }
};
