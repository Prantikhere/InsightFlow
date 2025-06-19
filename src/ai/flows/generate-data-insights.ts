
'use server';

/**
 * @fileOverview A flow to generate summarized insights from the queried data, which represents a knowledge base of enterprise schemas, considering chat history.
 *
 * - generateDataInsights - A function that handles the generation of summarized insights.
 * - GenerateDataInsightsInput - The input type for the generateDataInsights function.
 * - GenerateDataInsightsOutput - The return type for the generateDataInsights function.
 * - HistoryMessage - The type for a single message in the chat history.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HistoryMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string(),
});
export type HistoryMessage = z.infer<typeof HistoryMessageSchema>;

const GenerateDataInsightsInputSchema = z.object({
  query: z.string().describe('The user query in natural language, potentially refined by an interpretation step.'),
  data: z.string().describe('A JSON string representing the available enterprise data schemas (e.g., from CRM, HRM, ERP) and approved derived products. This acts as the knowledge base. Each core schema has fields, a description, and data_product_examples. Derived products have a name, description, fields, and source_systems.'),
  chatHistory: z.array(HistoryMessageSchema).optional().describe('The history of the conversation so far. Formatted as an array of objects with role ("user" or "model") and text content.'),
});
export type GenerateDataInsightsInput = z.infer<typeof GenerateDataInsightsInputSchema>;

const GenerateDataInsightsOutputSchema = z.object({
  insights: z.string().describe('The summarized insights generated from the queried data, based on the provided schemas. If the query cannot be answered with the provided schemas, state that clearly.'),
  clarificationQuestion: z.string().optional().describe('If the query is answerable but could be improved with more specific details (e.g., filtering, aggregation), ask a clarifying question.'),
  suggestedDataProduct: z.string().optional().describe('Based on the query and available schemas (core schema data_product_examples or derived product names), suggest ONE relevant data product name that the user might be interested in next. Always attempt this suggestion.'),
});
export type GenerateDataInsightsOutput = z.infer<typeof GenerateDataInsightsOutputSchema>;

// Internal schema for the prompt's input, augmenting HistoryMessage
const InternalPromptHistoryMessageSchema = HistoryMessageSchema.extend({
  isUser: z.boolean(),
  isModel: z.boolean(),
});
const InternalGenerateDataInsightsInputSchema = z.object({
  query: z.string().describe('The user query in natural language, potentially refined by an interpretation step.'),
  data: z.string().describe('A JSON string representing the available enterprise data schemas...'),
  chatHistory: z.array(InternalPromptHistoryMessageSchema).optional().describe('The history of the conversation so far, with role flags.'),
});

export async function generateDataInsights(input: GenerateDataInsightsInput): Promise<GenerateDataInsightsOutput> {
  return generateDataInsightsFlow(input);
}

const generateDataInsightsPrompt = ai.definePrompt({
  name: 'generateDataInsightsPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {
    schema: InternalGenerateDataInsightsInputSchema, // Use internal schema
  },
  output: {
    schema: GenerateDataInsightsOutputSchema,
  },
  prompt: `You are an AI assistant designed to provide summarized insights based on user queries, conversation history, and a provided set of enterprise data schemas and approved derived products.
The 'data' field you receive is a JSON string containing:
  1. 'core_schemas': A catalog of available data schemas from various systems (like CRM, HRM, ERP, Sales, Marketing, Legal, Logistics, Finance). Each schema has 'fields', a 'description', and 'data_product_examples' (user-facing names for insights derived from that schema).
  2. 'approved_derived_products': A list of AI-generated data products that have been approved. Each has a 'name', 'description', 'fields', and 'source_systems'.

Consider the conversation history provided to understand the context:
{{#if chatHistory}}
Previous Conversation:
{{#each chatHistory}}
{{#if isUser}}User: {{text}}{{/if}}
{{#if isModel}}AI: {{text}}{{/if}}
{{/each}}

Current Turn:
{{/if}}

User Query: {{{query}}}
Available Data (Knowledge Base): {{{data}}}

Your task:
1. Analyze the user's 'query' in the context of the 'chatHistory'.
2. Consult the 'data' (both core schemas and approved derived products) to understand what information is available.
3. If the query can be reasonably answered or addressed using the information described by the schemas/products, generate a concise insight. Your insight should be based on what *could* be derived from such data, not on actual data values (as you don't have them). For example, if the query is "show me customer churn" and CRM schemas exist with a 'Customer Churn Prediction' in 'data_product_examples', you might say "We can analyze customer churn by looking at customer signup dates and last interaction dates from the CRM's customer_profile data, which can inform the 'Customer Churn Prediction' data product."
4. If the query is about a data concept not covered by the provided schemas or derived products, clearly state that the information is not available or cannot be addressed with the current data catalog.
5. If the query is answerable but could be more specific or lead to a better insight with further refinement (e.g., "sales for which product?" or "employee data for which department?"), you can provide a preliminary insight and also pose a 'clarificationQuestion'.
6. Crucially, after providing the insight and any clarification question, ALWAYS attempt to identify and suggest ONE relevant data product in the 'suggestedDataProduct' field. This product should be chosen from the 'data_product_examples' within the core schemas, or from the 'name' or 'description' of the 'approved_derived_products' you have been provided in the 'data' input. Prioritize the most relevant match to the user's query or your generated insight. If the user's query already explicitly names a data product, you may omit this suggestion or suggest a complementary one if highly relevant. If, after a thorough search, no specific data product directly matches, you can briefly state that a direct match wasn't found but describe what kind of data product could be useful if it existed.

Focus on explaining *what kind of insights* can be derived from the described data in relation to the user's query. Do not invent data values.
If the query is too vague to map to any schema or product, your main insight should explain this, and you might ask a clarification question to guide the user.
  `,
});

const generateDataInsightsFlow = ai.defineFlow(
  {
    name: 'generateDataInsightsFlow',
    inputSchema: GenerateDataInsightsInputSchema, // Public schema
    outputSchema: GenerateDataInsightsOutputSchema,
  },
  async (input: GenerateDataInsightsInput) => { // Typed with public schema
    // Transform chatHistory for the prompt
    const augmentedChatHistory = input.chatHistory?.map(msg => ({
      ...msg,
      isUser: msg.role === 'user',
      isModel: msg.role === 'model',
    })) || []; // Ensure augmentedChatHistory is always an array

    const promptInput = {
      query: input.query,
      data: input.data,
      chatHistory: augmentedChatHistory,
    };

    const {output} = await generateDataInsightsPrompt(promptInput); // Pass transformed input
    return output!;
  }
);
