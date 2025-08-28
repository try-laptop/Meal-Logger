import { Header } from '@/components/Header';
import { MealDashboard } from '@/components/MealDashboard';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <MealDashboard />
    </div>
  );
}
