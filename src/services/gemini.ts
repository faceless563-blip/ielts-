import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function evaluateEssay(prompt: string, essay: string, taskType: 1 | 2) {
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      As an expert IELTS examiner, evaluate the following Task ${taskType} essay.
      
      Prompt:
      ${prompt}
      
      Essay:
      ${essay}
      
      Provide a detailed evaluation in JSON format with the following structure:
      {
        "bandScore": number,
        "feedback": {
          "taskResponse": "string",
          "coherence": "string",
          "vocabulary": "string",
          "grammar": "string",
          "summary": "string",
          "suggestions": ["string"]
        }
      }
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bandScore: { type: Type.NUMBER },
          feedback: {
            type: Type.OBJECT,
            properties: {
              taskResponse: { type: Type.STRING },
              coherence: { type: Type.STRING },
              vocabulary: { type: Type.STRING },
              grammar: { type: Type.STRING },
              summary: { type: Type.STRING },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["taskResponse", "coherence", "vocabulary", "grammar", "summary", "suggestions"]
          }
        },
        required: ["bandScore", "feedback"]
      }
    }
  });

  return JSON.parse(result.text);
}

export async function getSpeakingFeedback(transcript: string, prompt: string) {
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      As an IELTS Speaking examiner, evaluate this response to the prompt: "${prompt}"
      
      Transcript:
      ${transcript}
      
      Provide a band score and specific feedback on:
      1. Fluency and coherence
      2. Lexical resource
      3. Grammatical range and accuracy
      4. Pronunciation
      
      Format as JSON:
      {
        "bandScore": number,
        "feedback": {
          "fluency": "string",
          "vocabulary": "string",
          "grammar": "string",
          "pronunciation": "string",
          "summary": "string"
        }
      }
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bandScore: { type: Type.NUMBER },
          feedback: {
            type: Type.OBJECT,
            properties: {
              fluency: { type: Type.STRING },
              vocabulary: { type: Type.STRING },
              grammar: { type: Type.STRING },
              pronunciation: { type: Type.STRING },
              summary: { type: Type.STRING }
            },
            required: ["fluency", "vocabulary", "grammar", "pronunciation", "summary"]
          }
        },
        required: ["bandScore", "feedback"]
      }
    }
  });

  return JSON.parse(result.text);
}
