
'use server';

/**
 * @fileOverview A flow to interpret user queries, identify intent, and ask clarifying questions if ambiguous, considering chat history.
 *
 * - interpretUserQuery - A function that handles the interpretation of user queries.
 * - InterpretUserQueryInput - The input type for the interpretUserQuery function.
 * - InterpretUserQueryOutput - The return type for the interpretUserQuery function.
 * - HistoryMessage - The type for a single message in the chat history.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MIN_QUERY_LENGTH = 5; // Minimum characters for a query

const HistoryMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string(),
});
export type HistoryMessage = z.infer<typeof HistoryMessageSchema>;

const InterpretUserQueryInputSchema = z.object({
  query: z.string().describe('The natural language query from the user.'),
  chatHistory: z.array(HistoryMessageSchema).optional().describe('The history of the conversation so far. Formatted as an array of objects with role ("user" or "model") and text content.'),
});
export type InterpretUserQueryInput = z.infer<typeof InterpretUserQueryInputSchema>;

const InterpretUserQueryOutputSchema = z.object({
  interpretedQuery: z.string().describe('The interpreted query, possibly with clarifying questions. This should identify the core intent and relevant data entities or sources if discernible.'),
  isAmbiguous: z.boolean().describe('Whether the initial query was ambiguous.'),
  clarificationNeeded: z.string().optional().describe('A clarifying question to ask the user if the query is ambiguous or needs more specific information regarding data sources or desired outputs.'),
});
export type InterpretUserQueryOutput = z.infer<typeof InterpretUserQueryOutputSchema>;

export async function interpretUserQuery(input: InterpretUserQueryInput): Promise<InterpretUserQueryOutput> {
  if (input.query.trim().length < MIN_QUERY_LENGTH) {
    return {
      interpretedQuery: input.query, 
      isAmbiguous: true,
      clarificationNeeded: `Your query is a bit short. Please provide more details (at least ${MIN_QUERY_LENGTH} characters) so I can better understand what you're looking for.`,
    };
  }
  return interpretUserQueryFlow(input); 
}

const prompt = ai.definePrompt({
  name: 'interpretUserQueryPrompt',
  input: {schema: InterpretUserQueryInputSchema},
  output: {schema: InterpretUserQueryOutputSchema},
  prompt: `You are an AI assistant designed to interpret user queries related to enterprise data from systems like CRM, HRM, ERP, Sales, Marketing, Legal, Logistics, and Finance.

  Your goal is to understand the user's intent and what data they are looking for.
  - Identify the core intent (e.g., "summarize sales performance", "find employee details", "get project status", "analyze marketing campaign ROI").
  - Try to map the query to relevant data entities or sources (e.g., "customer profiles from CRM", "sales transactions", "employee master data from HRM").

  Consider the conversation history provided to understand the context:
  {{#if chatHistory}}
  Previous Conversation:
  {{#each chatHistory}}
  {{#if (eq role "user")}}User: {{text}}{{/if}}
  {{#if (eq role "model")}}AI: {{text}}{{/if}}
  {{/each}}
  Current Turn:
  {{/if}}

  User Query: {{{query}}}

  If the query is ambiguous or lacks specificity (even considering history):
  - Identify the ambiguity (e.g., unclear terminology, unspecified date ranges, missing data source, vague request).
  - Ask a concise and precise clarifying question to the user. For example, if they ask "show me sales," ask "Which period's sales are you interested in, and from which product or region?"
  - Do not make assumptions; always seek clarification when uncertain about the specific data product or scope.

  If the query is clear (considering history):
  - Rephrase it into a more structured or precise form that reflects the identified intent and relevant data. For example, "User wants a summary of Q4 sales for Product X."

  Output Format:
  - interpretedQuery: The interpreted form of the user query, highlighting intent and potential data sources.
  - isAmbiguous: true if the query was ambiguous or requires more detail, false otherwise.
  - clarificationNeeded: A specific question to clarify the ambiguity or gather more details, only if isAmbiguous is true.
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

// Export HistoryMessage type if it's intended to be used by other modules
// export { type HistoryMessage };
