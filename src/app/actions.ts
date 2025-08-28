'use server';

import { suggestMeal, type SuggestMealInput } from '@/ai/flows/suggest-meal';

export type SuggestionState = {
  suggestedHotel?: string;
  reason?: string;
  error?: string;
};

export async function getMealSuggestion(
  _prevState: SuggestionState,
  formData: FormData
): Promise<SuggestionState> {
  const preferences = formData.get('preferences') as string;
  const historicalData = formData.get('historicalData') as string;

  if (!historicalData) {
    return { error: 'No meal data available to make a suggestion.' };
  }

  const input: SuggestMealInput = {
    preferences: preferences || 'No specific preferences.',
    historicalData,
  };

  try {
    const result = await suggestMeal(input);
    return {
      suggestedHotel: result.suggestedHotel,
      reason: result.reason,
    };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to get suggestion from AI. Please try again.' };
  }
}
