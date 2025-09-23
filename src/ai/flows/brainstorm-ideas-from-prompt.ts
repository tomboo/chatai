'use server';
/**
 * @fileOverview Brainstorms a list of related ideas or subtopics from a short prompt.
 *
 * - brainstormIdeasFromPrompt - A function that handles the idea brainstorming process.
 * - BrainstormIdeasFromPromptInput - The input type for the brainstormIdeasFromPrompt function.
 * - BrainstormIdeasFromPromptOutput - The return type for the brainstormIdeasFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import {googleAI} from '@genkit-ai/googleai';

const BrainstormIdeasFromPromptInputSchema = z.object({
  prompt: z.string().describe('A short prompt or topic to brainstorm ideas from.'),
});
export type BrainstormIdeasFromPromptInput = z.infer<typeof BrainstormIdeasFromPromptInputSchema>;

const BrainstormIdeasFromPromptOutputSchema = z.object({
  ideas: z.array(z.string()).describe('A list of related ideas or subtopics.'),
});
export type BrainstormIdeasFromPromptOutput = z.infer<typeof BrainstormIdeasFromPromptOutputSchema>;

export async function brainstormIdeasFromPrompt(input: BrainstormIdeasFromPromptInput): Promise<BrainstormIdeasFromPromptOutput> {
  return brainstormIdeasFromPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'brainstormIdeasFromPromptPrompt',
  input: {schema: BrainstormIdeasFromPromptInputSchema},
  output: {schema: BrainstormIdeasFromPromptOutputSchema},
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `You are a brainstorming assistant. Given the following prompt, generate a list of related ideas or subtopics to help generate new content or explore different angles. Return the ideas as a list of strings.

Prompt: {{{prompt}}}`,
});

const brainstormIdeasFromPromptFlow = ai.defineFlow(
  {
    name: 'brainstormIdeasFromPromptFlow',
    inputSchema: BrainstormIdeasFromPromptInputSchema,
    outputSchema: BrainstormIdeasFromPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
