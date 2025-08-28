import { UtensilsCrossed } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-card border-b p-4 shadow-sm sticky top-0 z-20">
      <div className="container mx-auto flex items-center gap-3">
        <UtensilsCrossed className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-headline">
          Meal Compass
        </h1>
      </div>
    </header>
  );
}
