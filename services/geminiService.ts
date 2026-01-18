
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Message, Role, Attachment } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async *streamChat(
    history: Message[],
    useSearch: boolean = false,
    systemInstruction: string = "You are a helpful assistant.",
    signal?: AbortSignal
  ) {
    const modelName = 'gemini-3-flash-preview';
    
    const contents = history.map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: [
        ...(msg.attachments || []).map(att => ({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        })),
        { text: msg.text }
      ]
    }));

    const config: any = {
      systemInstruction: systemInstruction,
      tools: useSearch ? [{ googleSearch: {} }] : []
    };

    try {
      const response = await this.ai.models.generateContentStream({
        model: modelName,
        contents,
        config
      });

      let fullText = "";
      let sources: any[] = [];

      for await (const chunk of response) {
        // Check if aborted
        if (signal?.aborted) {
          return;
        }

        const text = chunk.text;
        if (text) {
          fullText += text;
          
          const grounding = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (grounding) {
             sources = grounding
                .filter((c: any) => c.web)
                .map((c: any) => ({
                    title: c.web.title,
                    uri: c.web.uri
                }));
          }

          yield { text: fullText, sources, done: false };
        }
      }

      yield { text: fullText, sources, done: true };
    } catch (error: any) {
      if (error.name === 'AbortError') return;
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
