import { LucideIcon } from "lucide-react";

interface ReminderCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  userRole: 'admin' | 'staff';
}

export function ReminderCard({ 
  icon: Icon, 
  title, 
  description, 
  userRole
}: ReminderCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
          <Icon size={20} className="text-foreground" />
        </div>
        
        <div className="flex-1">
          <h4 className="mb-1">{title}</h4>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
        
        <div className="text-sm text-muted-foreground">
          Admin only
        </div>
      </div>
    </div>
  );
}