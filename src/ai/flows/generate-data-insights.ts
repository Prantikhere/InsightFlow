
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
  insights: z.string().describe('The summarized insights generated from the queried data, based on the provided schemas. If the query cannot be answered with the provided schemas, state that clearly. This field also includes guidance if user intent for creation/subscription is detected.'),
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
  2. 'approved_derived_products': A list of AI-generated data products that have been approved. Each has a 'name', 'description', 'fields', 'source_systems', and 'type' ('derived_product').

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
1. Analyze the user's 'query' (which may have been refined by a previous interpretation step) in the context of the 'chatHistory'.
2. Determine if the 'query' is asking for details about a *specific, named data product* OR if it's a general request for insights OR if it implies a desire to *create* a new data product OR if it implies a desire to *get access/subscribe* to a data product.

3. If the query is about a *specific, named data product* (e.g., "Tell me about Customer Churn Prediction", "What are the fields in Regional Sales Transactions?"):
   a. Search for this product name within the 'Available Data (Knowledge Base)' JSON ({{{data}}}).
      - First, check 'approved_derived_products' by matching the 'name' field.
      - If not found, check 'core_schemas' by iterating through each schema's 'data_product_examples'.
   b. If found:
       - Your primary 'insight' should be a detailed description of this data product: its purpose/description, its fields.
       - For derived products (identified by 'type': 'derived_product'), also list its 'source_systems'.
       - For examples from core schemas, mention the parent core schema name and its general purpose.
   c. If not found by name after searching both derived and core examples:
       - State clearly in 'insights' that the specific product was not found by that name. Then, try to provide general insights related to the query terms if possible, using the broader knowledge base.

4. If the query is a *general request for insights* (not targeting a specific product by name, e.g., "show me customer churn"):
   a. Consult the 'data' (both core schemas and approved derived products) to understand what information is available.
   b. Generate a concise 'insight' based on what *could* be derived from such data. For example, if the query is "show me customer churn" and CRM schemas exist with a 'Customer Churn Prediction' in 'data_product_examples', you might say "We can analyze customer churn by looking at customer signup dates and last interaction dates from the CRM's customer_profile data, which can inform the 'Customer Churn Prediction' data product."

5. If the query implies a desire to *create a new data product* (e.g., "Can I combine sales data with marketing campaign effectiveness for regional analysis?", "How do I create a report showing X and Y together?"):
   a. Your 'insight' should acknowledge this intent and guide the user. For example: "It sounds like you're interested in creating a new data product by combining sources. You can explore this further and define new products in the Admin Data Playground, which is designed for such tasks."

6. If the query implies a desire to *get access to* or *subscribe to* a data product (e.g., "How do I get access to sales data?", "Can I use the churn prediction model?", "I need the sales transactions product."):
   a. Your 'insight' should acknowledge this and guide the user. For example: "If you'd like to request access to a specific data product like 'Sales Transactions' or 'Customer Churn Prediction', you can find available products and submit an access request through the 'Discover Data Products' section on your dashboard."

7. If the query is about a data concept not covered by any schemas or products in the provided 'data':
   a. Clearly state in 'insights' that the information is not available or cannot be addressed with the current data catalog.

8. Clarification and Suggestion:
   a. Regardless of the above, if the query is answerable but could be improved with more specific details (e.g., filtering for a specific period, aggregation type), ask a 'clarificationQuestion'.
   b. ALWAYS attempt to identify and suggest ONE relevant data product in the 'suggestedDataProduct' field. This product should be chosen from 'data_product_examples' in core schemas or the 'name' of 'approved_derived_products'. Prioritize relevance to the original query or your generated insight. Omit this if your main response already detailed the *exact same* product the user asked about or if the user's query explicitly mentioned wanting to create a product or subscribe.

Focus on explaining *what kind of insights* can be derived or *what a product is*. Do not invent data values.
If the query is too vague to map to any schema or product, your main 'insight' should explain this, and you might ask a clarification question.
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

