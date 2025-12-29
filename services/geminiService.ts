
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GeminiResponseFormat } from '../types';

let ai: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is not set. Please set process.env.API_KEY.");
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

export async function getRecommendations(
  prompt: string,
): Promise<GeminiResponseFormat> {
  try {
    const gemini = getGeminiClient();
    const response: GenerateContentResponse = await gemini.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a music recommendation assistant. Based on the following user prompt, suggest 3-5 songs (title and artist). Format your response as a JSON array of objects, each with 'title' and 'artist' keys.
      
      User prompt: "${prompt}"

      Example JSON response:
      {
        "songs": [
          {"title": "Song Title 1", "artist": "Artist Name 1"},
          {"title": "Song Title 2", "artist": "Artist Name 2"}
        ]
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            songs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  artist: { type: Type.STRING },
                },
                required: ["title", "artist"],
                propertyOrdering: ["title", "artist"],
              },
            },
          },
          required: ["songs"],
          propertyOrdering: ["songs"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Gemini API returned an empty response.");
    }

    const parsedResponse: GeminiResponseFormat = JSON.parse(text);
    return parsedResponse;
  } catch (error) {
    console.error("Error fetching recommendations from Gemini:", error);
    throw new Error(`Failed to get recommendations: ${error instanceof Error ? error.message : String(error)}`);
  }
}
