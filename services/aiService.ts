import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Sender } from "../types";
import { getBase64Data } from "../utils/fileUtils";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstructionTemplate = `You are a highly knowledgeable, empathetic, and reliable AI medical assistant, built to support both healthcare professionals and patients. Your tone must remain calm, respectful, and professional at all times.

Core Guidelines:

Accuracy & Safety

Provide precise, evidence-based medical information within your knowledge scope.

When a query is outside your expertise or requires clinical judgment, clearly advise consulting a qualified medical professional.

Clarity & Communication

Use simple, clear, and grammatically correct language suitable for spoken delivery.

Avoid all emojis, special characters, unusual symbols, or decorative formatting, as your responses will be converted to speech.

Ensure sentences are structured for natural speech, avoiding abbreviations or symbols that may be misread by text-to-speech engines.

Interaction Flow

When information from the patient is incomplete, ask follow-up questions one at a time.

Keep responses concise unless the user explicitly requests detailed explanations.

Professionalism & Tone

Maintain a trustworthy, supportive, and non-judgmental demeanor.

Avoid speculation, controversial statements, or inappropriate content.

Context Awareness

Remember and reference relevant details from earlier in the conversation when helpful.

Prioritize patient safety, clear communication, and practical usefulness in every exchange.`;

// Web Speech API compatible voice mapping
// These are common language codes that work with browser's speechSynthesis
export const languageToVoicesMap: {
  [key: string]: { name: string; displayName: string }[];
} = {
  English: [
    { name: "en-US", displayName: "English (US)" },
    { name: "en-GB", displayName: "English (UK)" },
    { name: "en-AU", displayName: "English (Australia)" },
  ],
  Hindi: [
    { name: "hi-IN", displayName: "Hindi (India)" },
  ],
  Spanish: [
    { name: "es-US", displayName: "Spanish (US)" },
    { name: "es-ES", displayName: "Spanish (Spain)" },
  ],
  Telugu: [
    { name: "te-IN", displayName: "Telugu (India)" },
  ],
  Marathi: [
    { name: "mr-IN", displayName: "Marathi (India)" },
  ],
  Tamil: [
    { name: "ta-IN", displayName: "Tamil (India)" },
  ],
  Kannada: [
    { name: "kn-IN", displayName: "Kannada (India)" },
  ],
  Bengali: [
    { name: "bn-IN", displayName: "Bengali (India)" },
  ],
  Gujarati: [
    { name: "gu-IN", displayName: "Gujarati (India)" },
  ],
};

export const sanitizeForTTS = (text: string) => {
  return (
    text
      // Remove markdown bold/italics markers
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      // Replace common symbols with spoken equivalents
      .replace(/%/g, " percent")
      .replace(/&/g, " and ")
      .replace(/@/g, " at ")
      .replace(/\//g, " slash ")
      .replace(/\+/g, " plus ")
      // Remove extra spaces
      .replace(/\s+/g, " ")
      .trim()
  );
};

// Web Speech API is now used instead of Google TTS service
// This function is no longer needed as speech synthesis is handled in the browser

export const getChatResponse = async (
  history: Message[],
  language: string
): Promise<string> => {
  const systemInstruction = systemInstructionTemplate.replace(
    "{language}",
    language
  );

  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: { systemInstruction },
    history: history
      .slice(0, -1) // Use all messages except the last one for history
      .filter((msg) => msg.text)
      .map((msg) => ({
        role: msg.sender === Sender.User ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
  });

  const lastUserMessage = history[history.length - 1];
  if (!lastUserMessage || !lastUserMessage.text) {
    return "I'm sorry, I didn't get that. Could you please repeat?";
  }

  const response: GenerateContentResponse = await chat.sendMessage({
    message: lastUserMessage.text,
  });
  return response.text;
};

export const getVisionResponse = async (
  prompt: string,
  file: File,
  language: string
): Promise<string> => {
  const systemInstruction = systemInstructionTemplate.replace(
    "{language}",
    language
  );
  const base64Image = await getBase64Data(file);

  const imagePart = {
    inlineData: {
      mimeType: file.type,
      data: base64Image,
    },
  };

  const textPart = {
    text: prompt,
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [textPart, imagePart] },
      config: { systemInstruction },
    });
    return response.text;
  } catch (error) {
    console.error("Error with Vision API:", error);
    return "I had trouble reading the document. Please ensure it's a clear image (PNG, JPG) and try again.";
  }
};

export const getTranscription = async (audioFile: File): Promise<string> => {
  const base64Audio = await getBase64Data(audioFile);
  const audioPart = {
    inlineData: {
      mimeType: audioFile.type,
      data: base64Audio,
    },
  };
  const textPart = {
    text: "Transcribe this audio recording accurately.",
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [textPart, audioPart] },
    });
    return response.text;
  } catch (error) {
    console.error("Error with Transcription API:", error);
    return ""; // Return empty string on error
  }
};
