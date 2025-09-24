"use server";

import { generateChatResponse } from "@/ai/flows/generate-chat-response";

export async function getAIResponse(prompt: string) {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
      return {
        success: false,
        message: "The Gemini API key is not set. Please add it to your .env file.",
      };
    }
    if (!prompt) {
      return { success: false, message: "Prompt cannot be empty." };
    }
    const result = await generateChatResponse({ prompt });
    return { success: true, message: result.response };
  } catch (error: any) {
    console.error("AI Error:", error);
    // Check for a specific API key error message
    if (error.message && error.message.includes("API key not valid")) {
       return {
        success: false,
        message: "Your API key is not valid. Please check your .env file and make sure the GEMINI_API_KEY is set correctly.",
      };
    }
    // Return a more specific error message if available
    const errorMessage = error.message || "An error occurred while fetching the AI response.";
    return {
      success: false,
      message: errorMessage,
    };
  }
}
