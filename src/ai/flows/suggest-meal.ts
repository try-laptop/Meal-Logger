'use server';

/**
 * @fileOverview This file defines the Genkit flow for suggesting a meal based on user data and preferences.
 *
 * - suggestMeal - A function that suggests a meal based on user preferences and historical data.
 * - SuggestMealInput - The input type for the suggestMeal function.
 * - SuggestMealOutput - The return type for the suggestMeal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMealInputSchema = z.object({
  preferences: z
    .string()
    .optional()
    .describe('User preferences for meals (e.g., vegetarian, spicy).'),
  historicalData: z
    .string()
    .describe(
      'Historical data of meals logged by the user, including hotel and meal type for each day.'
    ),
});
export type SuggestMealInput = z.infer<typeof SuggestMealInputSchema>;

const SuggestMealOutputSchema = z.object({
  suggestedHotel: z
    .string()
    .describe('The name of the hotel suggested for the meal.'),
  reason: z.string().describe('The reason for suggesting this hotel.'),
});
export type SuggestMealOutput = z.infer<typeof SuggestMealOutputSchema>;

export async function suggestMeal(input: SuggestMealInput): Promise<SuggestMealOutput> {
  return suggestMealFlow(input);
}

const suggestMealPrompt = ai.definePrompt({
  name: 'suggestMealPrompt',
  input: {schema: SuggestMealInputSchema},
  output: {schema: SuggestMealOutputSchema},
  prompt: `Based on the following historical meal data and user preferences, suggest a hotel for today's meal.

Historical Data: {{{historicalData}}}
User Preferences: {{{preferences}}}

Consider variety and user preferences when making the suggestion. Return the hotel name and the reason for the suggestion.
If preferences are missing, suggest a default option to maximize variety.`,
});

const suggestMealFlow = ai.defineFlow(
  {
    name: 'suggestMealFlow',
    inputSchema: SuggestMealInputSchema,
    outputSchema: SuggestMealOutputSchema,
  },
  async input => {
    const {output} = await suggestMealPrompt(input);
    return output!;
  }
);
