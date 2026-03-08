import { Injectable } from '@angular/core';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    const key = localStorage.getItem('gemini_api_key');
    if (key) {
      this.init(key);
    }
  }

  init(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
    localStorage.setItem('gemini_api_key', apiKey);
  }

  async generateItinerary(destination: string, days: number, interests: string[]): Promise<any> {
    if (!this.model) throw new Error('API Key not set');
    
    const prompt = `
      Create a detailed ${days}-day travel itinerary for ${destination} focusing on ${interests.join(', ')}.
      Return the response in strictly valid JSON format with this structure:
      {
        "destination": "${destination}",
        "days": [
          {
            "day": 1,
            "theme": "Theme of the day",
            "activities": [
              {
                "time": "Morning",
                "activity": "Activity description",
                "location": "Location Name",
                "coordinates": [lat, lng]
              }
            ]
          }
        ]
      }
      Do not include markdown code blocks. Just the raw JSON.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.candidates[0].content.parts[0].text;
      // Clean up markdown if present
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      throw error;
    }
  }
}
