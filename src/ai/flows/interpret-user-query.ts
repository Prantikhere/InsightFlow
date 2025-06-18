'use server';

/**
 * @fileOverview A flow to interpret user queries and ask clarifying questions if ambiguous.
 *
 * - interpretUserQuery - A function that handles the interpretation of user queries.
 * - InterpretUserQueryInput - The input type for the interpretUserQuery function.
 * - InterpretUserQueryOutput - The return type for the interpretUserQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretUserQueryInputSchema = z.object({
  query: z.string().describe('The natural language query from the user.'),
});
export type InterpretUserQueryInput = z.infer<typeof InterpretUserQueryInputSchema>;

const InterpretUserQueryOutputSchema = z.object({
  interpretedQuery: z.string().describe('The interpreted query, possibly with clarifying questions.'),
  isAmbiguous: z.boolean().describe('Whether the initial query was ambiguous.'),
  clarificationNeeded: z.string().optional().describe('A clarifying question to ask the user if the query is ambiguous.'),
});
export type InterpretUserQueryOutput = z.infer<typeof InterpretUserQueryOutputSchema>;

export async function interpretUserQuery(input: InterpretUserQueryInput): Promise<InterpretUserQueryOutput> {
  return interpretUserQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretUserQueryPrompt',
  input: {schema: InterpretUserQueryInputSchema},
  output: {schema: InterpretUserQueryOutputSchema},
  prompt: `You are an AI assistant designed to interpret user queries related to enterprise data.

  If the query is ambiguous, identify the ambiguity and ask a clarifying question to the user.
  If the query is clear, interpret it directly.

  User Query: {{{query}}}

  Consider the following:
  - Ambiguity can arise from unclear terminology or unspecified data sources.
  - Aim for concise and precise clarifying questions.
  - Do not make assumptions; always seek clarification when uncertain.

  Output Format:
  - interpretedQuery: The interpreted form of the user query.
  - isAmbiguous: true if the query was ambiguous, false otherwise.
  - clarificationNeeded: A specific question to clarify the ambiguity, only if isAmbiguous is true.
  `,
});

const interpretUserQueryFlow = ai.defineFlow(
  {
    name: 'interpretUserQueryFlow',
    inputSchema: InterpretUserQueryInputSchema,
    outputSchema: InterpretUserQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
