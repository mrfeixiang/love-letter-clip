import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL, GEMINI_IMAGE_MODEL, VEO_MODEL } from "../constants";

// Helper to get fresh AI instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCosmicPoem = async (belovedName: string): Promise<string> => {
  try {
    const ai = getAI();
    
    const prompt = `Write a 1-sentence poetic love line comparing "${belovedName}" to the stars or cosmos. Keep it short, ethereal, and romantic. Do not include quotes.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });

    return response.text || "You are the brightest star in my universe.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Even when the stars fall silent, my love for ${belovedName} echoes across the void.`;
  }
};

export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    const ai = getAI();
    // strip header if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
    
    const response = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: cleanBase64 } },
          { text: prompt }
        ]
      }
    });

    // Extract image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Edit Image Error:", error);
    throw error;
  }
};

export const generateVideo = async (base64Image: string): Promise<string> => {
  try {
    const ai = getAI();
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    let operation = await ai.models.generateVideos({
      model: VEO_MODEL,
      image: {
        imageBytes: cleanBase64,
        mimeType: 'image/png',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed to return URI");
    
    // Fetch the actual video bytes using the key
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Video Generation Error:", error);
    throw error;
  }
};
