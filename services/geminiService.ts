import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AISummary, SearchIntent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for Memory Summary
const summarySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "A creative 1-2 sentence summary of the experience." },
    highlights: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "3-5 key highlights or interesting facts about the location."
    },
    tags: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Relevant tags for categorization (e.g., nature, food, urban)."
    },
    mood: { type: Type.STRING, description: "The overall mood of the memory (e.g., peaceful, adventurous)." }
  },
  required: ["summary", "highlights", "tags", "mood"]
};

// Schema for Search Intent
const searchSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tags derived from the query." },
    placeType: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Types of places mentioned." },
    dateRange: {
      type: Type.OBJECT,
      properties: {
        start: { type: Type.STRING, description: "ISO date string start." },
        end: { type: Type.STRING, description: "ISO date string end." }
      }
    },
    location: { type: Type.STRING, description: "Specific location mentioned." }
  }
};

export const generateMemorySummary = async (
  locationName: string,
  userNotes: string,
  date: string
): Promise<AISummary> => {
  try {
    const prompt = `
      I am creating a travel memory for a trip to ${locationName} on ${date}.
      Here are my rough notes: "${userNotes}".
      
      Please generate a concise summary, key highlights, appropriate tags, and the mood of this experience.
      Do not invent specific events not mentioned, but you can add general interesting facts about the location if relevant.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: summarySchema,
        systemInstruction: "You are a thoughtful personal travel assistant helping to journal memories."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AISummary;
  } catch (error) {
    console.error("Error generating summary:", error);
    // Fallback in case of error
    return {
      summary: "Visited " + locationName,
      highlights: ["Trip to " + locationName],
      tags: ["travel"],
      mood: "neutral"
    };
  }
};

export const parseSearchQuery = async (query: string): Promise<SearchIntent["filters"]> => {
  try {
    const prompt = `
      Analyze this search query for a travel journal: "${query}".
      Extract structured filters to help search the database.
      Current Date: ${new Date().toISOString().split('T')[0]}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: searchSchema,
        systemInstruction: "You are a search query parser. Extract filters strictly based on user intent."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text);
  } catch (error) {
    console.error("Error parsing search:", error);
    return {};
  }
};
