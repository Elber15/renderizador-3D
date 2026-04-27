import { GoogleGenAI, Type } from "@google/genai";
import { ARScene } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sceneSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    name: { type: Type.STRING },
    description: { type: Type.STRING },
    objects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          type: { 
            type: Type.STRING, 
            description: "One of: box, sphere, cylinder, plane, cone, torus" 
          },
          position: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          rotation: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          scale: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          material: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              color: { type: Type.STRING, description: "Hex color code" },
              roughness: { type: Type.NUMBER },
              metalness: { type: Type.NUMBER },
              opacity: { type: Type.NUMBER },
              transparent: { type: Type.BOOLEAN },
            },
            required: ["type", "color"]
          },
          modelUrl: { type: Type.STRING }
        },
        required: ["id", "name", "type", "position", "rotation", "scale", "material"]
      }
    },
    lights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, description: "One of: directional, point, spot, ambient" },
          position: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          color: { type: Type.STRING },
          intensity: { type: Type.NUMBER }
        },
        required: ["id", "type", "position", "color", "intensity"]
      }
    },
    environment: {
      type: Type.OBJECT,
      properties: {
        backgroundColor: { type: Type.STRING },
        showGrid: { type: Type.BOOLEAN },
      },
      required: ["backgroundColor", "showGrid"]
    }
  },
  required: ["id", "name", "description", "objects", "lights", "environment"]
};

export async function generateSceneFromPrompt(prompt: string): Promise<ARScene> {
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: `You are an expert AR/VR scene architect. 
      Your task is to translate a user's natural language request into a structured JSON representation of a 3D scene.
      Use professional design principles (composition, lighting, color theory).
      
      SPATIAL CONSTRAINTS:
      - Place objects near the origin (0,0,0).
      - X range: -15 to 15
      - Y range: 0 to 8
      - Z range: -15 to 15
      - ALWAYS include a large floor object (e.g., box with scale [30, 0.2, 30]) at position [0, -0.1, 0].
      - Typical scales for decorative objects should be between 0.8 and 4.0.
      
      GEOMETRY:
      - Name objects clearly (e.g., 'Asphalt_Track', 'Neon_Sign').
      - For complex shapes, compose them from basic primitives (box, sphere, cylinder, cone, torus).
      - Use material properties (roughness, metalness) to differentiate surfaces.
      
      Always include at least one directional light and one ambient light.
      Provide only the JSON object.`,
      responseMimeType: "application/json",
      responseSchema: sceneSchema,
    }
  });

  const text = result.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as ARScene;
}
