export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export const Days: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export type MealLog = {
  hotelName: string;
  day: Day;
  meal: string;
};

export type Hotel = {
  id: string;
  name: string;
};
