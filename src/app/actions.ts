"use server";

import { brainstormIdeasFromPrompt } from "@/ai/flows/brainstorm-ideas-from-prompt";

export async function getAIResponse(prompt: string) {
  try {
    if (!prompt) {
      return { success: false, message: "Prompt cannot be empty." };
    }
    const result = await brainstormIdeasFromPrompt({ prompt });
    // The flow returns an array of ideas. We'll join them into a single string.
    const response = result.ideas.join("\n\n");
    return { success: true, message: response };
  } catch (error: any) {
    console.error("AI Error:", error);
    // Return a more specific error message if available
    const errorMessage = error.message || "An error occurred while fetching the AI response.";
    return {
      success: false,
      message: errorMessage,
    };
  }
}
