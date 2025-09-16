import { Menu, LayoutGrid, Users, CreditCard } from "lucide-react";
import { ReminderCard } from "./ReminderCard";
import { Button } from "./ui/button";

interface ReminderItem {
  id: string;
  icon: any;
  title: string;
  description: string;
}

interface ReminderPageProps {
  userRole: 'admin' | 'staff';
  onSkipAll: () => void;
  onComplete: () => void;
}

// Fixed checklist items matching the image design
const checklistItems: ReminderItem[] = [
  {
    id: 'menu',
    icon: Menu,
    title: 'Create a Menu',
    description: 'Add your dishes, prices, and categories'
  },
  {
    id: 'layout',
    icon: LayoutGrid,
    title: 'Create a Table Layout',
    description: 'Set up your dining room layout and table numbers'
  },
  {
    id: 'staff',
    icon: Users,
    title: 'Set Staff & Roles',
    description: 'Add team members and assign permissions'
  },
  {
    id: 'payment',
    icon: CreditCard,
    title: 'Set Banking / Payments',
    description: 'Configure payment processing and banking details'
  }
];

export function ReminderPage({ 
  userRole, 
  onSkipAll, 
  onComplete 
}: ReminderPageProps) {
  return (
    <div className="h-screen flex flex-col items-center justify-center p-8 bg-background">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h2 className="mb-2">Setup Checklist</h2>
          <p className="text-muted-foreground">
            Complete these tasks to get your restaurant ready for service.
          </p>
        </div>
        
        <div className="space-y-4 mb-8">
          {checklistItems.map((item) => (
            <ReminderCard
              key={item.id}
              icon={item.icon}
              title={item.title}
              description={item.description}
              userRole={userRole}
            />
          ))}
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={() => window.open('https://dashboard.simpalpos.com', '_blank')}
            className="flex-1 h-12 bg-black text-white hover:bg-black/90 border-black"
          >
            Go to Control Dashboard
          </Button>
          
          <Button 
            onClick={onSkipAll} 
            variant="ghost" 
            className="flex-1 h-12 text-muted-foreground hover:text-foreground"
          >
            Skip Remaining
          </Button>
        </div>
      </div>
    </div>
  );
}