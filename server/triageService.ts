// server/triageService.ts
// Gemini integrates image triage with municipal classification so the backend can turn a report photo plus user context into structured civic dispatch data.
import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';

/**
 * Service to interface with Google Generative AI (Gemini 3.5 Flash)
 * to triage civic infrastructure issues.
 */
export class TriageService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not set in environment variables. Triage will run in simulation mode.");
    }
    // Initialize the modern @google/genai SDK
    this.ai = new GoogleGenAI({
      apiKey: apiKey || 'MOCK_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  /**
   * Analyzes an image for civic issues using Gemini 3.5 Flash.
   * Integrates user's textual description and captured coordinates into prompt context.
   * Falls back to a structured simulated triage if the API key is invalid or missing.
   */
  async triageIssue(
    imageBuffer: Buffer,
    mimeType: string,
    description: string,
    latitude: number,
    longitude: number
  ): Promise<{
    issue: string;
    category: 'Public Works' | 'Sanitation' | 'Electricity';
    severity: number;
    technicalDescription: string;
  }> {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return this.getSimulatedTriage(description, latitude, longitude);
    }

    try {
      const promptText = `Analyze this image of a civic infrastructure issue.
Context provided by the reporting citizen:
- User-Provided Description of incident: "${description || 'None'}"
- Automatically Captured Coordinates: Latitude: ${latitude || 'Unknown'}, Longitude: ${longitude || 'Unknown'}

Please use this combined image, user description, and GPS coordinates context to perform a thorough triage of the incident. Generate a formal municipal issue report.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              { text: promptText },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: imageBuffer.toString('base64')
                }
              }
            ]
          }
        ],
        config: {
          systemInstruction: 
            'You are the automated triage engine for SnapResolve AI. ' +
            'Analyze the image and user-provided context for civic infrastructure issues (e.g., Pothole, Garbage, Streetlight). ' +
            'Categorize into: [Public Works, Sanitation, Electricity]. ' +
            'Provide a severity score (1-10) and a detailed technical assessment. ' +
            'Output ONLY valid JSON matching this schema: ' +
            '{"issue": "string", "category": "Public Works" | "Sanitation" | "Electricity", "severity": number, "technicalDescription": "string"}',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              issue: { type: Type.STRING, description: "Short title of the identified issue" },
              category: { 
                type: Type.STRING, 
                enum: ["Public Works", "Sanitation", "Electricity"],
                description: "Civic category of the issue"
              },
              severity: { type: Type.INTEGER, description: "A severity score rating from 1 (minor) to 10 (critical)" },
              technicalDescription: { type: Type.STRING, description: "A detailed technical engineering assessment" }
            },
            required: ["issue", "category", "severity", "technicalDescription"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text returned from Gemini");
      }

      const triageResult = JSON.parse(responseText.trim());
      
      // Basic validation
      if (!triageResult.issue || !triageResult.category || !triageResult.severity) {
        throw new Error("Incomplete triage structure in AI response");
      }

      return triageResult;
    } catch (error) {
      console.error("Gemini API Triage error, falling back to simulation:", error);
      return this.getSimulatedTriage(description, latitude, longitude);
    }
  }

  /**
   * Simulates triage if Gemini key is missing or fails.
   */
  private getSimulatedTriage(description: string, latitude: number, longitude: number) {
    const descLower = (description || "").toLowerCase();
    
    // Custom simulated triage based on user description keywords
    if (descLower.includes("garbage") || descLower.includes("trash") || descLower.includes("dump") || descLower.includes("clean")) {
      return {
        issue: "Accumulated Solid Waste Spillage",
        category: "Sanitation" as const,
        severity: 5,
        technicalDescription: `Simulated response: Based on user description "${description || 'Not provided'}" and coordinates (${latitude}, ${longitude}), there is an active sanitation block requiring solid waste container clearance and sanitization.`
      };
    }

    if (descLower.includes("wire") || descLower.includes("light") || descLower.includes("electric") || descLower.includes("power") || descLower.includes("shock")) {
      return {
        issue: "Municipal Power Grid Vulnerability",
        category: "Electricity" as const,
        severity: 8,
        technicalDescription: `Simulated response: Electrical vulnerability identified near coordinates (${latitude}, ${longitude}). Direct user context: "${description || 'Not provided'}". Re-routing crew to secure exposed components and restore grid line integrity.`
      };
    }

    // Default simulation fallback (Pothole/Public Works)
    return {
      issue: "Asphalt Layer Pavement Failure",
      category: "Public Works" as const,
      severity: 6,
      technicalDescription: `Simulated response: Infrastructure degradation identified at coordinates (${latitude}, ${longitude}) matching: "${description || 'Not provided'}". Structural sub-base assessment suggests standard asphalt patch-and-repair is sufficient.`
    };
  }
}
