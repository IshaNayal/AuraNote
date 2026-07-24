import { GoogleGenerativeAI, Schema, SchemaType } from '@google/generative-ai';

export interface AIProcessingResult {
  title: string;
  summary: string;
  tasks: string[];
  classification: string;
}

const aiResponseSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    title: {
      type: SchemaType.STRING,
      description: "A short, catchy, and context-aware title for the note (max 6 words).",
    },
    summary: {
      type: SchemaType.STRING,
      description: "A concise 2-3 sentence summary of the note's main points.",
    },
    classification: {
      type: SchemaType.STRING,
      description: "A single category word for this note (e.g., Idea, Meeting, Journal, Todo, Random).",
    },
    tasks: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "A list of actionable tasks or reminders extracted from the note. If none, return an empty array.",
    }
  },
  required: ["title", "summary", "classification", "tasks"],
};

export async function processNoteWithAI(text: string): Promise<AIProcessingResult> {
  try {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    
    if (!apiKey || apiKey.trim() === '') {
      throw new Error("API_KEY_MISSING");
    }

    const genAI = new GoogleGenerativeAI(apiKey.trim());
    
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: aiResponseSchema,
      }
    });

    const prompt = `
    Analyze the following note or voice transcript and extract the requested information.
    Format your response EXACTLY according to the JSON schema.
    
    Note Content:
    """
    ${text}
    """
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const parsed: AIProcessingResult = JSON.parse(responseText);
    return parsed;
  } catch (error: any) {
    console.error("AI Pipeline Error:", error);
    throw error;
  }
}
