import { GoogleGenAI } from "@google/genai";
import { BLUE_BIAS_SUFFIX } from '../constants';
import { prepareCanvasForOutpainting } from './imageUtils';
import { ProcessingOptions } from '../types';

// Initialize the client
// API Key must be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateOutpaint = async (options: ProcessingOptions): Promise<string> => {
  const { file, targetWidth, targetHeight, prompt, favorBlue } = options;

  try {
    // 1. Prepare the image: Center original on target canvas
    const { base64, mimeType } = await prepareCanvasForOutpainting(file, targetWidth, targetHeight);

    // 2. Construct the prompt
    let finalPrompt = prompt.trim();
    
    if (!finalPrompt) {
      finalPrompt = "Seamlessly extend this image to fill the canvas. Continue the scenery, lighting, textures, and perspective of the central image naturally into the white space.";
    } else {
      finalPrompt = `${finalPrompt}. Seamlessly extend the central image to fill the surrounding white space based on this description.`;
    }

    if (favorBlue) {
      finalPrompt += BLUE_BIAS_SUFFIX;
    }
    
    finalPrompt += " High quality, photorealistic, blending the edges perfectly.";

    // 3. Call Gemini
    // Using gemini-2.5-flash-image for image editing/generation capabilities
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: finalPrompt
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64
            }
          }
        ]
      }
    });

    // 4. Extract the image from response
    // The model may return text and image parts. We look for inlineData.
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) {
      throw new Error("No content generated from model.");
    }

    let resultBase64 = '';

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        resultBase64 = part.inlineData.data;
        break; // Found the image
      }
    }

    if (!resultBase64) {
       // Fallback: sometimes it might fail to gen image if prompt is refused or safety filter triggers
       // Check for text to give a better error
       const textPart = parts.find(p => p.text);
       if (textPart?.text) {
         throw new Error(`Model returned text instead of image: ${textPart.text}`);
       }
       throw new Error("Model did not return an image. Please try a different prompt or image.");
    }

    return `data:image/png;base64,${resultBase64}`;

  } catch (error) {
    console.error("Gemini API Error:", error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("An unexpected error occurred during generation.");
  }
};
