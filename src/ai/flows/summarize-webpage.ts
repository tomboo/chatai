'use server';

/**
 * @fileOverview Summarizes the content of a webpage given a URL.
 *
 * - summarizeWebpage - A function that takes a URL and returns a summary of the webpage.
 * - SummarizeWebpageInput - The input type for the summarizeWebpage function.
 * - SummarizeWebpageOutput - The return type for the summarizeWebpage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import {Readability} from '@mozilla/readability';
import {JSDOM} from 'jsdom';
import {googleAI} from '@genkit-ai/googleai';

const SummarizeWebpageInputSchema = z.object({
  url: z.string().describe('The URL of the webpage to summarize.'),
});
export type SummarizeWebpageInput = z.infer<typeof SummarizeWebpageInputSchema>;

const SummarizeWebpageInternalInputSchema = z.object({
  url: z.string().describe('The URL of the webpage to summarize.'),
  content: z.string().describe('The content of the webpage to summarize.'),
});


const SummarizeWebpageOutputSchema = z.object({
  summary: z.string().describe('The summary of the webpage.'),
});
export type SummarizeWebpageOutput = z.infer<typeof SummarizeWebpageOutputSchema>;

export async function summarizeWebpage(input: SummarizeWebpageInput): Promise<SummarizeWebpageOutput> {
  return summarizeWebpageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWebpagePrompt',
  input: {schema: SummarizeWebpageInternalInputSchema},
  output: {schema: SummarizeWebpageOutputSchema},
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `You are an expert summarizer.  Summarize the content of the following webpage.  Make the summary as concise as possible while still capturing the key points.\n\nWebpage content: {{{content}}}`,
});

const summarizeWebpageFlow = ai.defineFlow(
  {
    name: 'summarizeWebpageFlow',
    inputSchema: SummarizeWebpageInputSchema,
    outputSchema: SummarizeWebpageOutputSchema,
  },
  async input => {
    try {
      const response = await fetch(input.url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const html = await response.text();

      const dom = new JSDOM(html);
      const reader = new Readability(dom.window.document);
      const article = reader.parse();

      if (!article) {
        throw new Error('Could not parse webpage content.');
      }

      const {output} = await prompt({content: article.textContent, url: input.url});
      return output!;
    } catch (error: any) {
      console.error('Failed to summarize webpage:', error);
      return {summary: `Failed to summarize webpage: ${error.message}`};
    }
  }
);
