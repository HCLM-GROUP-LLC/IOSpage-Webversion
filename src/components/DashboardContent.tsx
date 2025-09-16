import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Utensils, 
  ShoppingBag, 
  Calendar,
  Settings,
  Users,
  Clock,
  Truck
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
}

interface DashboardContentProps {
  mode: 'front' | 'table' | 'custom';
  onModeAction: (action: string) => void;
  currentStaff: StaffMember | null;
}

export function DashboardContent({ mode, onModeAction, currentStaff }: DashboardContentProps) {
  if (!currentStaff) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const currentTime = new Date().toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  const frontModeButtons = [
    {
      id: 'dine-in',
      label: 'Dine-In',
      icon: Utensils,
      description: 'Table service orders',
      color: 'bg-black hover:bg-gray-800',
      count: '12 active'
    },
    {
      id: 'to-go',
      label: 'To-Go',
      icon: ShoppingBag,
      description: 'Takeout & pick-up',
      color: 'bg-black hover:bg-gray-800',
      count: '5 pending'
    },
    {
      id: 'delivery',
      label: 'Delivery',
      icon: Truck,
      description: 'Home delivery orders',
      color: 'bg-black hover:bg-gray-800',
      count: '2 out'
    },
    {
      id: 'reservations',
      label: 'Reservations',
      icon: Calendar,
      description: 'Table bookings',
      color: 'bg-black hover:bg-gray-800',
      count: '3 today'
    }
  ];

  return (
    <div className="flex-1 p-8 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-end mb-4">
        {/* Mode Switch button removed - moved to Display & System settings */}
      </div>

      {/* Mode Content */}
      {mode === 'front' && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl w-full px-4">
            {frontModeButtons.map((button) => {
              const Icon = button.icon;
              return (
                <Card 
                  key={button.id}
                  className="hover:shadow-lg transition-all cursor-pointer transform hover:scale-105 h-full"
                  onClick={() => onModeAction(button.id)}
                >
                  <CardContent className="p-10 text-center h-full flex flex-col justify-center">
                    <div className={`w-28 h-28 rounded-full ${button.color} flex items-center justify-center mx-auto mb-6`}>
                      <Icon size={48} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-3">{button.label}</h3>
                    <p className="text-muted-foreground mb-6">{button.description}</p>

                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'table' && (
        <div className="flex-1 flex flex-col">
          <div className="text-center mb-8">
            <h2 className="text-xl text-muted-foreground">Table Layout View</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Enter your PIN to select a table for ordering, billing, or clearing
            </p>
          </div>
          
          {/* Table Layout Grid */}
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 16 }, (_, i) => {
                const tableNumber = i + 1;
                const statuses = ['available', 'occupied', 'needs-cleaning', 'reserved'];
                const status = statuses[Math.floor(Math.random() * statuses.length)];
                
                const statusColors = {
                  available: 'bg-gray-100 border-gray-300 hover:bg-gray-200',
                  occupied: 'bg-green-100 border-green-300 hover:bg-green-200',
                  'needs-cleaning': 'bg-red-100 border-red-300 hover:bg-red-200',
                  reserved: 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200'
                };

                const statusLabels = {
                  available: 'Available',
                  occupied: 'Occupied',
                  'needs-cleaning': 'Cleaning',
                  reserved: 'Reserved'
                };
                
                return (
                  <Button
                    key={tableNumber}
                    variant="outline"
                    className={`h-24 flex flex-col items-center justify-center ${statusColors[status as keyof typeof statusColors]}`}
                    onClick={() => onModeAction(`table-${tableNumber}`)}
                  >
                    <span className="font-semibold">Table {tableNumber}</span>
                    <span className="text-xs mt-1">{statusLabels[status as keyof typeof statusLabels]}</span>
                  </Button>
                );
              })}
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-6 mt-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
              <span className="text-sm text-muted-foreground">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
              <span className="text-sm text-muted-foreground">Needs Cleaning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
              <span className="text-sm text-muted-foreground">Reserved</span>
            </div>
          </div>
        </div>
      )}

      {mode === 'custom' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings size={24} className="text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Custom Mode</h2>
            <p className="text-muted-foreground mb-6">
              This mode is reserved for future extensions such as "Quick Checkout Mode" or "Takeout Mode"
            </p>
            <Button variant="outline" onClick={() => onModeAction('configure-custom')}>
              Configure Custom Mode
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}