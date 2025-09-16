import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';

import { 
  User, 
  ShoppingCart, 
  MenuIcon, 
  CreditCard, 
  MoreHorizontal, 
  Home,
  LogOut,
  Settings,
  Table,
  Calendar,
  Clock,
  Timer
} from 'lucide-react';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
}

interface NavigationSidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  currentStaff: StaffMember | null;
  onStaffLogout: () => void;
}

export function NavigationSidebar({ 
  currentPage, 
  onPageChange, 
  currentStaff, 
  onStaffLogout 
}: NavigationSidebarProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [workTime, setWorkTime] = useState('0:00');

  const navigationItems = [
    { id: 'table', label: 'Tables', icon: Table },
    { id: 'menu', label: 'Menu', icon: MenuIcon },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'reservations', label: 'Reservations', icon: Calendar },
    { id: 'transactions', label: 'Transactions', icon: CreditCard },
    { id: 'more', label: 'More', icon: MoreHorizontal },
  ];

  // Update timer every minute
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      if (currentStaff?.isClockedIn && currentStaff.clockInTime) {
        const diff = now.getTime() - currentStaff.clockInTime.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setWorkTime(`${hours}:${minutes.toString().padStart(2, '0')}`);
      } else {
        setWorkTime('0:00');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentStaff]);

  if (!currentStaff) {
    return (
      <div className="w-32 bg-sidebar border-r border-sidebar-border flex flex-col h-screen items-center justify-center">

      </div>
    );
  }

  return (
    <div className="w-32 bg-sidebar border-r border-sidebar-border flex flex-col h-screen">
      {/* Dashboard Home Button */}
      <div className="p-3 border-b border-sidebar-border">
        <Button
          variant={currentPage === 'dashboard' ? "default" : "ghost"}
          className={`w-full h-20 flex flex-col items-center gap-2 ${
            currentPage === 'dashboard'
              ? "bg-sidebar-primary text-sidebar-primary-foreground"
              : "hover:bg-sidebar-accent text-sidebar-foreground"
          }`}
          onClick={() => onPageChange('dashboard')}
        >
          <Home size={28} />
          <span className="text-sm leading-tight">Dashboard</span>
        </Button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 py-6 flex flex-col justify-center">
        <div className="space-y-3 px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            // Only show the More button for Managers
            if (item.id === 'more' && currentStaff?.role !== 'Manager') {
              return null;
            }
            
            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                className={`w-full h-20 flex flex-col items-center gap-2 ${
                  isActive 
                    ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                    : "hover:bg-sidebar-accent text-sidebar-foreground"
                }`}
                onClick={() => onPageChange(item.id)}
              >
                <Icon size={24} />
                <span className="text-sm leading-tight">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Staff Profile Section with Timer */}
      <div className="p-4 border-t border-sidebar-border">
        <Button
          variant="ghost"
          className="w-full h-auto p-3 flex flex-col items-center gap-3 hover:bg-sidebar-accent"
          onClick={onStaffLogout}
        >
          <Avatar className="w-10 h-10">
            <AvatarImage src={currentStaff.avatar} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              {currentStaff.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div className="text-sm text-center leading-tight w-full">
            <div className="text-sidebar-foreground truncate w-full">{currentStaff.name}</div>
            <div className="text-muted-foreground text-xs">{currentStaff.role}</div>
            
            {/* Clock Status and Timer */}
            <div className="mt-2 space-y-1">
              <Badge 
                variant={currentStaff.isClockedIn ? "default" : "secondary"}
                className="text-xs px-2 py-0.5 h-4"
              >
                {currentStaff.isClockedIn ? 'Clocked In' : 'Clocked Out'}
              </Badge>
              
              {currentStaff.isClockedIn && (
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <Timer size={12} />
                  <span>{workTime}</span>
                </div>
              )}
            </div>
          </div>
        </Button>
      </div>
    </div>
  );
}