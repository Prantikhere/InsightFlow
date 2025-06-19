
'use server';
/**
 * @fileOverview A flow to generate a new, derived data product from existing schemas.
 *
 * - generateDerivedDataProduct - A function that handles the derived data product generation.
 * - GenerateDerivedDataProductInput - The input type for the function.
 * - GenerateDerivedDataProductOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SelectedSchemaInputSchema = z.object({
  sourceSystem: z.string().describe('The original system of the data product (e.g., CRM, ERP).'),
  schemaName: z.string().describe('The name of the existing data product/schema.'),
  description: z.string().describe('The description of the existing data product/schema.'),
  fields: z.array(z.string()).describe('The fields of the existing data product/schema.'),
});
export type SelectedSchemaInput = z.infer<typeof SelectedSchemaInputSchema>;

const GenerateDerivedDataProductInputSchema = z.object({
  selectedSchemas: z.array(SelectedSchemaInputSchema).min(1).max(3).describe('An array of 1 to 3 selected existing data products (schemas) to combine.'),
  userGoal: z.string().optional().describe('The user\'s stated goal or desired outcome for the new data product. This provides context for the AI.'),
});
export type GenerateDerivedDataProductInput = z.infer<typeof GenerateDerivedDataProductInputSchema>;

const DerivedProductSourceSchema = z.object({
    sourceSystem: z.string().describe('The original system of the source data product.'),
    schemaName: z.string().describe('The name of the source data product/schema used.'),
});

const GenerateDerivedDataProductOutputSchema = z.object({
  derivedProductName: z.string().describe('A concise and descriptive name for the newly generated data product.'),
  derivedProductDescription: z.string().describe('A detailed description of what the new data product represents and its potential uses.'),
  derivedProductFields: z.array(z.string()).describe('A list of potential fields for the new data product. These fields should be logically derived or combined from the source schemas.'),
  sourceSchemas: z.array(DerivedProductSourceSchema).describe('A list of the source data products/schemas that were used to create this derived product.'),
  justification: z.string().describe('An explanation of how the new data product is derived and why it is valuable based on the selected schemas and user goal.'),
});
export type GenerateDerivedDataProductOutput = z.infer<typeof GenerateDerivedDataProductOutputSchema>;

export async function generateDerivedDataProduct(input: GenerateDerivedDataProductInput): Promise<GenerateDerivedDataProductOutput> {
  return generateDerivedDataProductFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDerivedDataProductPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: GenerateDerivedDataProductInputSchema},
  output: {schema: GenerateDerivedDataProductOutputSchema},
  prompt: `You are an expert Data Architect AI. Your task is to design a new, derived data product by combining information from existing data schemas.

Consider the following selected data schemas:
{{#each selectedSchemas}}
- Source System: {{sourceSystem}}
  Schema Name: {{schemaName}}
  Description: {{description}}
  Fields: [{{#each fields}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}]
{{/each}}

The user's goal for this new data product is: "{{#if userGoal}}{{{userGoal}}}{{else}}To find new insights by combining these data sources.{{/if}}"

Based on the provided schemas and the user's goal, please define a new, derived data product.
Your definition should include:
1.  'derivedProductName': A clear and concise name for the new data product.
2.  'derivedProductDescription': A detailed explanation of what this new data product offers and its potential business value.
3.  'derivedProductFields': A list of specific fields for this new data product. These fields should be thoughtfully derived or combined from the source schemas. For example, if one schema has 'order_total' and another has 'customer_region', a derived field could be 'average_order_value_by_region'. Do not just list all fields from all source schemas; create new, meaningful fields.
4.  'sourceSchemas': List the 'sourceSystem' and 'schemaName' for each of the original data products used.
5.  'justification': Explain your reasoning. How do the selected schemas combine to meet the user's goal or create new value? Why are the proposed fields relevant?

Focus on creating a truly 'derived' product that offers more than the sum of its parts. Be innovative but practical.
  `,
});

const generateDerivedDataProductFlow = ai.defineFlow(
  {
    name: 'generateDerivedDataProductFlow',
    inputSchema: GenerateDerivedDataProductInputSchema,
    outputSchema: GenerateDerivedDataProductOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
