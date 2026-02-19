import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API
// Note: We use the client-side key for this demo as requested by the user's architecture
// In a production environment with sensitive keys, this should be proxied through a backend.
// We instantiate the client inside functions to ensure we use the latest key if it changes (e.g. via selection dialog)

export interface CosmosData {
  name: string;
  type: 'Object' | 'Event' | 'Theory';
  shortDescription: string;
  detailedHistory: string;
  keyData: Record<string, string>;
  imagePrompt: string;
}

export async function generateCosmosData(query: string): Promise<CosmosData> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    You are an expert astronomer and cosmologist for the website COSBIMOS.
    The user is asking about: "${query}".
    
    Please provide a structured JSON response with the following fields:
    1. "name": The official name of the object, event, or theory.
    2. "type": One of "Object", "Event", or "Theory".
    3. "shortDescription": A concise, engaging summary (max 2 sentences).
    4. "detailedHistory": A comprehensive history of its discovery and significance. Use Markdown formatting. Highlight key dates or names in bold.
    5. "keyData": A JSON object of key statistics or facts. 
       - If it's an Object (e.g., Planet, Black Hole): Mass, Radius, Distance from Earth, Age, Temperature, etc.
       - If it's an Event (e.g., Supernova, Eclipse): Date/Frequency, Duration, Magnitude, Cause, etc.
       - If it's a Theory (e.g., Big Bang, Relativity): Proposer, Year Proposed, Key Equation (if any), Core Concept.
    6. "imagePrompt": A highly detailed, artistic prompt to generate a photorealistic or cinematic visualization of this subject.
    
    Ensure the "keyData" keys are readable labels (e.g., "Distance from Earth" instead of "distance").
    Return ONLY valid JSON.
  `;

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
    }
  });

  const text = result.text;
  if (!text) throw new Error("No data generated");
  
  return JSON.parse(text) as CosmosData;
}

export async function generateCosmosImage(prompt: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const result = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      // @ts-ignore - imageConfig is valid for this model but might be missing in strict types
      imageConfig: {
        aspectRatio: "16:9",
        // imageSize is not supported by gemini-2.5-flash-image
      }
    }
  });

  // Iterate through parts to find the image
  if (result.candidates && result.candidates[0].content.parts) {
    for (const part of result.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("No image generated");
}
