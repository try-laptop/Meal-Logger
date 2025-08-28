'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Hotel, MealLog, Day } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Days } from '@/types';
import { useFormState } from 'react-dom';
import { getMealSuggestion, type SuggestionState } from '@/app/actions';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Hotel as HotelIcon, Calendar as CalendarIcon, Utensils, Lightbulb, ChefHat, Info, History } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

const hotelSchema = z.object({
  name: z.string().min(1, 'Hotel name is required'),
});

const mealLogSchema = z.object({
  hotelName: z.string().min(1, 'Please select a hotel.'),
  day: z.enum(Days),
  meal: z.string().min(1, 'Meal description is required.'),
});

const initialHotels: Hotel[] = [
  { id: '1', name: 'Hotel Alpha' },
  { id: '2', name: 'Hotel Beta' },
];

const initialMealLogs: MealLog[] = [
  { hotelName: 'Hotel Alpha', day: 'Monday', meal: 'Pasta with Red Sauce' },
  { hotelName: 'Hotel Beta', day: 'Monday', meal: 'Chicken Curry with Rice' },
  { hotelName: 'Hotel Alpha', day: 'Tuesday', meal: 'Vegetable Stir-fry' },
  { hotelName: 'Hotel Beta', day: 'Tuesday', meal: 'Fish and Chips' },
  { hotelName: 'Hotel Alpha', day: 'Wednesday', meal: 'Burger and Fries' },
  { hotelName: 'Hotel Beta', day: 'Wednesday', meal: 'Lentil Soup and Bread' },
  { hotelName: 'Hotel Alpha', day: 'Thursday', meal: 'Pizza' },
  { hotelName: 'Hotel Beta', day: 'Thursday', meal: 'Tacos' },
];

export function MealDashboard() {
  const [hotels, setHotels] = useState<Hotel[]>(initialHotels);
  const [mealLogs, setMealLogs] = useState<MealLog[]>(initialMealLogs);
  const [currentDay, setCurrentDay] = useState<Day>('Monday');
  const [isMealLogDialogOpen, setMealLogDialogOpen] = useState(false);
  const [isHotelDialogOpen, setHotelDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const dayOfWeek = new Date().toLocaleString('en-US', { weekday: 'long' }) as Day;
    setCurrentDay(dayOfWeek);
  }, []);

  const hotelForm = useForm<z.infer<typeof hotelSchema>>({
    resolver: zodResolver(hotelSchema),
    defaultValues: { name: '' },
  });

  const mealLogForm = useForm<z.infer<typeof mealLogSchema>>({
    resolver: zodResolver(mealLogSchema),
    defaultValues: {
      hotelName: '',
      day: 'Monday',
      meal: '',
    },
  });

  function addHotel(data: z.infer<typeof hotelSchema>) {
    const newHotel: Hotel = { id: Date.now().toString(), name: data.name };
    setHotels([...hotels, newHotel]);
    hotelForm.reset();
    setHotelDialogOpen(false);
    toast({
        title: "Hotel Added!",
        description: `${data.name} has been added to your list of hotels.`,
    });
  }

  function addMealLog(data: z.infer<typeof mealLogSchema>) {
    setMealLogs(currentLogs => [...currentLogs, data]);
    mealLogForm.reset();
    setMealLogDialogOpen(false);
    toast({
        title: "Meal Logged!",
        description: `Meal for ${data.hotelName} on ${data.day} has been saved.`,
    });
  }

  const mealsForToday = useMemo(() => {
    return mealLogs.filter(log => log.day === currentDay);
  }, [mealLogs, currentDay]);

  const historicalDataString = useMemo(() => {
    return mealLogs.map(log => `${log.day}: ${log.hotelName} - ${log.meal}`).join('\n');
  }, [mealLogs]);

  const initialState: SuggestionState = {};
  const [state, formAction] = useFormState(getMealSuggestion, initialState);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-lg animate-fade-in">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                        <CalendarIcon className="w-6 h-6 text-primary" />
                        Today's Meals ({currentDay})
                    </CardTitle>
                    <CardDescription>What's on the menu today at your local hotels.</CardDescription>
                </CardHeader>
                <CardContent>
                    {mealsForToday.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2">
                        {mealsForToday.map((log, index) => (
                            <Card key={index} className="bg-background border-l-4 border-accent">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <HotelIcon className="w-5 h-5 text-foreground/80" />
                                        {log.hotelName}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex items-start gap-3 pl-4">
                                    <Utensils className="w-5 h-5 mt-1 text-accent flex-shrink-0" />
                                    <p className="text-foreground/90">{log.meal}</p>
                                </CardContent>
                            </Card>
                        ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 px-4 border-2 border-dashed rounded-lg">
                            <ChefHat className="w-12 h-12 mx-auto text-muted-foreground" />
                            <p className="mt-4 text-muted-foreground">No meals logged for today. Start by adding some meal schedules!</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="flex flex-wrap gap-4">
                <Dialog open={isMealLogDialogOpen} onOpenChange={setMealLogDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>Log a Meal</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Log a New Meal</DialogTitle>
                        </DialogHeader>
                        <Form {...mealLogForm}>
                        <form onSubmit={mealLogForm.handleSubmit(addMealLog)} className="space-y-4">
                             <FormField
                                control={mealLogForm.control}
                                name="hotelName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Hotel</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a hotel" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {hotels.map(hotel => <SelectItem key={hotel.id} value={hotel.name}>{hotel.name}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                                />
                               <FormField
                                control={mealLogForm.control}
                                name="day"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Day of the Week</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value ?? currentDay}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a day" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {Days.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                                />
                            <FormField
                            control={mealLogForm.control}
                            name="meal"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Meal Description</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Paneer Butter Masala" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit" className="w-full">Add Meal Log</Button>
                        </form>
                        </Form>
                    </DialogContent>
                </Dialog>
                
                <Dialog open={isHotelDialogOpen} onOpenChange={setHotelDialogOpen}>
                    <DialogTrigger asChild>
                        <Button variant="secondary">Add a Hotel</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add a New Hotel</DialogTitle>
                        </DialogHeader>
                         <Form {...hotelForm}>
                            <form onSubmit={hotelForm.handleSubmit(addHotel)} className="space-y-4">
                                <FormField
                                control={hotelForm.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Hotel Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Grand Hyatt" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <Button type="submit" className="w-full">Add Hotel</Button>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
                
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline"><History className="mr-2 h-4 w-4" />View History</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>Full Meal Schedule</DialogTitle>
                        </DialogHeader>
                        <div className="max-h-[60vh] overflow-y-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Day</TableHead>
                                        <TableHead>Hotel</TableHead>
                                        <TableHead>Meal</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mealLogs.sort((a,b) => Days.indexOf(a.day) - Days.indexOf(b.day) || a.hotelName.localeCompare(b.hotelName)).map((log, i) => (
                                        <TableRow key={i}>
                                            <TableCell className="font-medium">{log.day}</TableCell>
                                            <TableCell>{log.hotelName}</TableCell>
                                            <TableCell>{log.meal}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>

        <div className="lg:col-span-1">
            <Card className="shadow-lg sticky top-24 animate-fade-in">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                        <Lightbulb className="w-6 h-6 text-primary" />
                        Meal Suggestion
                    </CardTitle>
                    <CardDescription>Let AI help you decide where to eat today.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={formAction} className="space-y-4">
                        <Textarea
                        name="preferences"
                        placeholder="Any preferences? e.g., 'vegetarian', 'spicy', 'I had chicken yesterday'"
                        rows={3}
                        />
                        <input type="hidden" name="historicalData" value={historicalDataString} />
                        <Button type="submit" className="w-full">Get Suggestion</Button>
                    </form>
                    
                    {state.error && (
                        <Alert variant="destructive" className="mt-4">
                            <Info className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{state.error}</AlertDescription>
                        </Alert>
                    )}

                    {state.suggestedHotel && (
                         <Alert className="mt-4 border-primary/50 bg-primary/10">
                            <ChefHat className="h-4 w-4 text-primary" />
                            <AlertTitle className="text-primary-foreground font-bold">Recommendation</AlertTitle>
                            <AlertDescription className="text-foreground">
                                <p className="font-bold text-lg mt-2">{state.suggestedHotel}</p>
                                <p className="text-sm mt-1">{state.reason}</p>
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
