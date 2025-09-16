import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { 
  CreditCard, 
  DollarSign,
  Users,
  BarChart3,
  Receipt,
  Building2,
  Monitor,
  HardDrive,
  HelpCircle,
  Shield,
  Clock,
  Badge,
  ArrowLeft
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
}

interface SettingsContentProps {
  currentStaff: StaffMember;
  onPageChange: (page: string) => void;
}

interface SettingsCategory {
  id: string;
  title: string;
  description: string;
  icon: any;
  iconColor: string;
  backgroundClass: string;
  items: {
    title: string;
    description: string;
    action: string;
    icon: any;
  }[];
}

export function SettingsContent({ currentStaff, onPageChange }: SettingsContentProps) {
  const settingsCategories: SettingsCategory[] = [
    {
      id: 'business-operations',
      title: 'Business Operations',
      description: 'Manage daily business operations and financial settings',
      icon: DollarSign,
      iconColor: 'text-emerald-600',
      backgroundClass: 'bg-emerald-50 dark:bg-emerald-900/20',
      items: [
        {
          title: 'Tip Adjustments',
          description: 'Manage pending tip entries for credit card transactions',
          action: 'tip-adjustments',
          icon: DollarSign
        },
        {
          title: 'Discounts & Promotions',
          description: 'Configure discount codes and promotional offers',
          action: 'discounts-promotions',
          icon: Badge
        },
        {
          title: 'Tax & Service Charges',
          description: 'Configure sales tax and service charge settings',
          action: 'tax-service-charges',
          icon: Receipt
        }
      ]
    },
    {
      id: 'staff-management',
      title: 'Staff Management',
      description: 'Manage staff accounts, schedules, and permissions',
      icon: Users,
      iconColor: 'text-blue-600',
      backgroundClass: 'bg-blue-50 dark:bg-blue-900/20',
      items: [
        {
          title: 'Staff CICO (Clock in/out)',
          description: 'Track staff work hours and manage time clocking',
          action: 'staff-cico',
          icon: Clock
        },
        {
          title: 'Roles & Permissions',
          description: 'Manage staff accounts, roles, and system permissions',
          action: 'staff-roles-permissions',
          icon: Shield
        },
        {
          title: 'Shift Management',
          description: 'Open/close shifts, cash handover, daily reconciliation',
          action: 'shift-management',
          icon: Clock
        }
      ]
    },
    {
      id: 'hardware-payments',
      title: 'Hardware & Payments',
      description: 'Configure payment processors and hardware devices',
      icon: CreditCard,
      iconColor: 'text-amber-600',
      backgroundClass: 'bg-amber-50 dark:bg-amber-900/20',
      items: [
        {
          title: 'Payment Settings',
          description: 'Configure payment methods and processors',
          action: 'payment-settings',
          icon: CreditCard
        },
        {
          title: 'Hardware Setup',
          description: 'Configure printers, cash drawers, and card readers',
          action: 'hardware-setup',
          icon: HardDrive
        },
        {
          title: 'Receipt Settings',
          description: 'Customize receipt templates with tax & service charges',
          action: 'receipt-settings',
          icon: Receipt
        }
      ]
    },
    {
      id: 'display-system',
      title: 'Display & System',
      description: 'System settings, languages, and display options',
      icon: Monitor,
      iconColor: 'text-cyan-600',  
      backgroundClass: 'bg-cyan-50 dark:bg-cyan-900/20',
      items: [
        {
          title: 'Display & Languages',
          description: 'Display settings, modes, languages, and keyboards',
          action: 'display-modes',
          icon: Monitor
        },
        {
          title: 'System Info & Support',
          description: 'Backup & sync, system info, updates, and support',
          action: 'system-info-support',
          icon: HelpCircle
        }
      ]
    },
    {
      id: 'restaurant-data',
      title: 'Restaurant & Data',
      description: 'Restaurant information, reports, and analytics',
      icon: Building2,
      iconColor: 'text-rose-600',
      backgroundClass: 'bg-rose-50 dark:bg-rose-900/20',
      items: [
        {
          title: 'My Restaurant',
          description: 'Basic info, logo, branch details, and layout design',
          action: 'my-restaurant',
          icon: Building2
        },
        {
          title: 'Reports & Analytics',
          description: 'Daily, monthly, quarterly, and yearly reports',
          action: 'reports-analytics',
          icon: BarChart3
        }
      ]
    }
  ];

  const handleItemClick = (action: string) => {
    onPageChange(action);
  };

  return (
    <div className="flex-1 bg-background overflow-hidden flex flex-col">
      {/* Fixed Header */}
      <div className="border-b border-border bg-card flex-shrink-0">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange('dashboard')}
              className="p-2 hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold">More</h1>
              <p className="text-muted-foreground">Configure system settings and manage your restaurant</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 h-fit">
            {settingsCategories.map((category) => {
              const CategoryIcon = category.icon;
              
              return (
                <Card key={category.id} className="h-fit hover:shadow-lg transition-all duration-200 border-border/50">
                  <CardHeader className="pb-6">
                    <div className="flex items-start gap-5">
                      <div className={`p-4 rounded-xl ${category.backgroundClass} flex-shrink-0`}>
                        <CategoryIcon className={`h-7 w-7 ${category.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-xl font-semibold mb-3">{category.title}</CardTitle>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0 pb-6">
                    <div className="space-y-3">
                      {category.items.map((item, index) => {
                        const ItemIcon = item.icon;
                        return (
                          <Button
                            key={index}
                            variant="ghost"
                            onClick={() => handleItemClick(item.action)}
                            className="w-full justify-start p-5 h-auto hover:bg-muted/60 transition-all duration-150 group"
                          >
                            <div className="flex items-start gap-4 w-full">
                              <div className="p-2.5 rounded-lg bg-muted/50 transition-all duration-150 group-hover:bg-muted group-hover:scale-105 flex-shrink-0">
                                <ItemIcon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors duration-150" />
                              </div>
                              <div className="flex-1 text-left min-w-0">
                                <div className="text-base font-semibold text-foreground group-hover:text-primary transition-colors duration-150 mb-2">
                                  {item.title}
                                </div>
                                <div className="text-sm text-muted-foreground leading-relaxed break-words overflow-hidden whitespace-normal max-w-full hyphens-auto">
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}