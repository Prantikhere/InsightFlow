
'use server';

/**
 * @fileOverview A flow to generate summarized insights from the queried data, which represents a knowledge base of enterprise schemas.
 *
 * - generateDataInsights - A function that handles the generation of summarized insights.
 * - GenerateDataInsightsInput - The input type for the generateDataInsights function.
 * - GenerateDataInsightsOutput - The return type for the generateDataInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDataInsightsInputSchema = z.object({
  query: z.string().describe('The user query in natural language, potentially refined by an interpretation step.'),
  data: z.string().describe('A JSON string representing the available enterprise data schemas (e.g., from CRM, HRM, ERP). This acts as the knowledge base. Each schema has fields, a description, and data_product_examples which are user-facing names for insights derived from that schema.'),
});
export type GenerateDataInsightsInput = z.infer<typeof GenerateDataInsightsInputSchema>;

const GenerateDataInsightsOutputSchema = z.object({
  insights: z.string().describe('The summarized insights generated from the queried data, based on the provided schemas. If the query cannot be answered with the provided schemas, state that clearly.'),
  clarificationQuestion: z.string().optional().describe('If the query is answerable but could be improved with more specific details (e.g., filtering, aggregation), ask a clarifying question.'),
  suggestedDataProduct: z.string().optional().describe('Based on the query and available schemas (specifically their data_product_examples), suggest ONE relevant data product name that the user might be interested in next. Only suggest if a highly relevant, distinct data product example exists.'),
});
export type GenerateDataInsightsOutput = z.infer<typeof GenerateDataInsightsOutputSchema>;

export async function generateDataInsights(input: GenerateDataInsightsInput): Promise<GenerateDataInsightsOutput> {
  return generateDataInsightsFlow(input);
}

const generateDataInsightsPrompt = ai.definePrompt({
  name: 'generateDataInsightsPrompt',
  input: {
    schema: GenerateDataInsightsInputSchema,
  },
  output: {
    schema: GenerateDataInsightsOutputSchema,
  },
  prompt: `You are an AI assistant designed to provide summarized insights based on user queries and a provided set of enterprise data schemas.
The 'data' field you receive is a JSON string representing a catalog of available data schemas from various systems (like CRM, HRM, ERP, Sales, Marketing, Legal, Logistics, Finance). Each schema has 'fields', a 'description', and 'data_product_examples' (these are user-facing names for insights derived from the schema).

Your task:
1. Analyze the user's 'query'.
2. Consult the 'data' (schemas) to understand what information is available.
3. If the query can be reasonably answered or addressed using the information described by the schemas, generate a concise insight. Your insight should be based on what *could* be derived from such data, not on actual data values (as you don't have them). For example, if the query is "show me customer churn" and CRM schemas exist with a 'Customer Churn Prediction' in 'data_product_examples', you might say "We can analyze customer churn by looking at customer signup dates and last interaction dates from the CRM's customer_profile data, which can inform the 'Customer Churn Prediction' data product."
4. If the query is about a data concept not covered by the provided schemas, clearly state that the information is not available or cannot be addressed with the current data catalog.
5. If the query is answerable but could be more specific or lead to a better insight with further refinement (e.g., "sales for which product?" or "employee data for which department?"), you can provide a preliminary insight and also pose a 'clarificationQuestion'.
6. After providing the insight and any clarification question, if there is a highly relevant and distinct 'data_product_examples' entry from one of the schemas that aligns well with the user's query or your generated insight, suggest ONE such data product name in the 'suggestedDataProduct' field. Choose the most relevant one. Do not suggest if nothing seems directly applicable or if the query itself names a data product.

User Query: {{{query}}}
Available Data Schemas (Knowledge Base): {{{data}}}

Focus on explaining *what kind of insights* can be derived from the described data in relation to the user's query. Do not invent data values.
If the query is too vague to map to any schema, your main insight should explain this, and you might ask a clarification question to guide the user.
  `,
});

const generateDataInsightsFlow = ai.defineFlow(
  {
    name: 'generateDataInsightsFlow',
    inputSchema: GenerateDataInsightsInputSchema,
    outputSchema: GenerateDataInsightsOutputSchema,
  },
  async input => {
    const {output} = await generateDataInsightsPrompt(input);
    return output!;
  }
);
