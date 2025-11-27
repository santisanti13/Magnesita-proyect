import { SearchResult, GroundingChunk } from "../types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const searchParks = async (
  query: string,
  userLocation?: { latitude: number; longitude: number }
): Promise<SearchResult> => {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/search-parks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({
        query,
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      text: data.text || "No se encontraron resultados.",
      locations: data.locations || [],
    };
  } catch (error) {
    console.error("Error searching parks:", error);
    throw error;
  }
};

export const generateParkImage = async (parkName: string): Promise<string | null> => {
  try {
    const prompt = `A hyper-realistic, 8k resolution, cinematic wide shot of a calisthenics park named "${parkName}" in a sunny outdoor setting in Spain. 
    Professional photography, golden hour lighting, sharp focus on pull-up bars, parallel bars, and monkey bars. 
    The park has modern street workout equipment. Trees and urban environment in the background. No people, just the empty equipment ready for workout. 
    High quality, photorealistic.`;

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_NAME,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        // Nano banana models don't support responseMimeType for images, just extract inlineData
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    return null;
  } catch (error) {
    console.error("Error generating park image:", error);
    return null; // Fail gracefully
  }
};