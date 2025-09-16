import { LucideIcon } from "lucide-react";
import { Button } from "./ui/button";

interface PermissionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onAllow: () => void;
  onSkip: () => void;
  canSkip: boolean;
}

export function PermissionCard({ 
  icon: Icon, 
  title, 
  description, 
  onAllow, 
  onSkip, 
  canSkip 
}: PermissionCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-8 max-w-md mx-auto text-center shadow-sm">
      <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
        <Icon size={32} className="text-accent-foreground" />
      </div>
      
      <h3 className="mb-3">{title}</h3>
      <p className="text-muted-foreground mb-8">{description}</p>
      
      <div className="space-y-3">
        <Button 
          onClick={onAllow}
          className="w-full h-12"
          size="lg"
        >
          Allow
        </Button>
        
        {canSkip && (
          <Button 
            onClick={onSkip}
            variant="outline"
            className="w-full h-12"
            size="lg"
          >
            Skip
          </Button>
        )}
      </div>
    </div>
  );
}