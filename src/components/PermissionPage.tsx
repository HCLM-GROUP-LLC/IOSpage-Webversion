import { Camera, Bluetooth, MapPin, Bell } from "lucide-react";
import { PermissionCard } from "./PermissionCard";
import { Progress } from "./ui/progress";

interface PermissionPageProps {
  currentPermission: number;
  userRole: 'admin' | 'staff';
  onPermissionComplete: () => void;
}

const permissions = [
  {
    icon: Camera,
    title: "Camera Access",
    description: "Take photos of menu items and receipts for better organization and customer experience."
  },
  {
    icon: Bluetooth,
    title: "Bluetooth Access", 
    description: "Connect to receipt printers, card readers, and kitchen displays wirelessly."
  },
  {
    icon: MapPin,
    title: "Location Access",
    description: "Enable delivery tracking, location-based features, and accurate order routing."
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Receive important alerts about new orders, payment confirmations, and system updates."
  }
];

export function PermissionPage({ 
  currentPermission, 
  userRole, 
  onPermissionComplete 
}: PermissionPageProps) {
  const permission = permissions[currentPermission];
  const progress = ((currentPermission + 1) / permissions.length) * 100;
  
  const handleAllow = () => {
    // In a real implementation, this would trigger the actual permission request
    onPermissionComplete();
  };
  
  const handleSkip = () => {
    onPermissionComplete();
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center p-8 bg-background">
      <div className="w-full max-w-md mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-muted-foreground">
            {currentPermission + 1} of {permissions.length} permissions
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(progress)}%
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
      
      <PermissionCard
        icon={permission.icon}
        title={permission.title}
        description={permission.description}
        onAllow={handleAllow}
        onSkip={handleSkip}
        canSkip={userRole === 'admin'}
      />
    </div>
  );
}