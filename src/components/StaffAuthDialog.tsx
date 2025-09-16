import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { 
  User, 
  Lock, 
  LogIn, 
  LogOut, 
  UserCheck,
  AlertCircle,
  Delete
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

interface StaffAuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStaffAction: (staff: StaffMember, action: 'login' | 'clockin' | 'clockout') => void;
  currentStaff: StaffMember | null;
  staffMembers: StaffMember[];
}

export function StaffAuthDialog({ 
  open, 
  onOpenChange, 
  onStaffAction,
  currentStaff,
  staffMembers
}: StaffAuthDialogProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [actionType, setActionType] = useState<'action' | 'clockin' | 'clockout'>('action');
  const [confirmedStaff, setConfirmedStaff] = useState<StaffMember | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
      setConfirmedStaff(null);
      setShowConfirmation(false);
      setActionType('action');
    }
  }, [open]);

  const handleNumberPress = (number: string) => {
    if (pin.length < 4) {
      const newPin = pin + number;
      setPin(newPin);
      setError('');
      
      // Auto-validate when 4 digits are entered
      if (newPin.length === 4) {
        setTimeout(() => {
          handlePinSubmit(newPin);
        }, 100);
      }
    }
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const handlePinSubmit = (pinToValidate: string = pin) => {
    if (pinToValidate.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    // Find staff member by PIN
    const staff = staffMembers.find(s => s.pin === pinToValidate);
    
    if (!staff) {
      setError('Invalid PIN. Please try again.');
      setPin('');
      return;
    }

    // Check if action type is valid for the staff member
    if (actionType === 'action' && !staff.isClockedIn) {
      setError('You must clock in first before accessing the system.');
      setPin('');
      return;
    }

    if (actionType === 'clockin' && staff.isClockedIn) {
      setError('You are already clocked in.');
      setPin('');
      return;
    }

    if (actionType === 'clockout' && !staff.isClockedIn) {
      setError('You are not currently clocked in.');
      setPin('');
      return;
    }

    // Show confirmation for clock in/out, proceed directly for action
    if (actionType === 'action') {
      onStaffAction(staff, 'login');
      onOpenChange(false);
      setPin('');
      setError('');
    } else {
      setConfirmedStaff(staff);
      setShowConfirmation(true);
      setError('');
    }
  };

  const handleConfirmAction = () => {
    if (!confirmedStaff) return;

    const action = actionType === 'clockin' ? 'clockin' : 'clockout';
    onStaffAction(confirmedStaff, action);
    onOpenChange(false);
    setPin('');
    setError('');
    setConfirmedStaff(null);
    setShowConfirmation(false);
  };

  const handleBack = () => {
    setShowConfirmation(false);
    setConfirmedStaff(null);
    setPin('');
    setError('');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const calculateHoursWorked = (clockInTime: Date) => {
    const now = new Date();
    const diff = now.getTime() - clockInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const getActionIcon = () => {
    switch (actionType) {
      case 'action':
        return <UserCheck size={20} />;
      case 'clockin':
        return <LogIn size={20} />;
      case 'clockout':
        return <LogOut size={20} />;
      default:
        return <UserCheck size={20} />;
    }
  };

  // Number pad layout
  const numberButtons = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['C', '0', '⌫']
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-w-5xl h-[90vh] max-h-[900px] p-16">
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="flex items-center justify-center gap-3 text-3xl">
            {getActionIcon()}
            Staff Authentication
          </DialogTitle>
          <DialogDescription className="text-xl text-muted-foreground">
            
          </DialogDescription>
        </DialogHeader>

        {!showConfirmation ? (
          <div className="flex-1 flex flex-col space-y-8">
            {/* Action Type Tabs */}
            <Tabs value={actionType} onValueChange={(value) => setActionType(value as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-3 h-16">
                <TabsTrigger value="action" className="flex flex-col items-center gap-2 h-14">
                  <UserCheck size={20} />
                  <span className="text-base">Access POS System</span>
                </TabsTrigger>
                <TabsTrigger value="clockin" className="flex flex-col items-center gap-2 h-14">
                  <LogIn size={20} />
                  <span className="text-base">Clock In</span>
                </TabsTrigger>
                <TabsTrigger value="clockout" className="flex flex-col items-center gap-2 h-14">
                  <LogOut size={20} />
                  <span className="text-base">Clock Out</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Separator />

            {/* PIN Display */}
            <div className="flex-1 flex flex-col justify-center space-y-6 px-4 py-6 min-h-0">
              <div className="text-center space-y-6">
                <h3 className="text-xl flex items-center justify-center gap-3">
                  <Lock size={22} />
                  Enter Your PIN
                </h3>
                
                {/* PIN Dots Display */}
                <div className="flex justify-center gap-4">
                  {[0, 1, 2, 3].map((index) => (
                    <div
                      key={index}
                      className={`w-5 h-5 rounded-full border-2 ${
                        index < pin.length
                          ? 'bg-primary border-primary'
                          : 'border-muted-foreground'
                      }`}
                    />
                  ))}
                </div>

                {/* Fixed height container for error messages to prevent layout shift */}
                <div className="h-6 flex items-center justify-center">
                  {error && (
                    <p className="text-sm text-destructive flex items-center justify-center gap-2">
                      <AlertCircle size={14} />
                      {error}
                    </p>
                  )}
                </div>
              </div>

              {/* Number Pad */}
              <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                {numberButtons.flat().map((button, index) => (
                  <Button
                    key={index}
                    variant={button === 'C' || button === '⌫' ? 'outline' : 'secondary'}
                    size="lg"
                    className={`h-14 text-xl font-semibold ${
                      button === 'C' || button === '⌫' ? 'text-destructive' : ''
                    }`}
                    onClick={() => {
                      if (button === 'C') {
                        handleClear();
                      } else if (button === '⌫') {
                        handleDelete();
                      } else {
                        handleNumberPress(button);
                      }
                    }}
                  >
                    {button === '⌫' ? (
                      <Delete size={24} />
                    ) : button === 'C' ? (
                      <span className="text-lg">C</span>
                    ) : (
                      button
                    )}
                  </Button>
                ))}
              </div>
            </div>




          </div>
        ) : (
          /* Confirmation Screen */
          <div className="flex-1 flex flex-col justify-center space-y-8">
            <div className="text-center">
              <Avatar className="w-28 h-28 mx-auto mb-6">
                <AvatarImage src={confirmedStaff?.avatar} />
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                  {confirmedStaff?.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-2xl font-semibold mb-2">{confirmedStaff?.name}</h3>
              <p className="text-lg text-muted-foreground">{confirmedStaff?.role}</p>
            </div>

            {actionType === 'clockin' && (
              <div className="text-center p-8 bg-green-50 border border-green-200 rounded-lg">
                <LogIn className="w-14 h-14 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-green-900 mb-3">Confirm Clock In</h3>
                <p className="text-lg text-green-700">
                  Are you ready to start your shift?
                </p>
              </div>
            )}

            {actionType === 'clockout' && confirmedStaff && (
              <div className="text-center p-8 bg-red-50 border border-red-200 rounded-lg">
                <LogOut className="w-14 h-14 text-red-600 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-red-900 mb-3">Confirm Clock Out</h3>
                <p className="text-lg text-red-700 mb-4">
                  Ready to end your shift?
                </p>
                {confirmedStaff.clockInTime && (
                  <div className="space-y-2">
                    <div className="text-base text-red-600">
                      Clocked in at: {formatTime(confirmedStaff.clockInTime)}
                    </div>
                    <div className="text-base text-red-700 font-medium">
                      Total time worked: {calculateHoursWorked(confirmedStaff.clockInTime)}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              <Button 
                variant="outline" 
                onClick={handleBack}
                size="lg"
                className="h-14 text-lg"
              >
                Back
              </Button>
              <Button 
                onClick={handleConfirmAction} 
                size="lg"
                className="flex items-center justify-center gap-3 h-14 text-lg"
              >
                {actionType === 'clockin' ? (
                  <>
                    <LogIn size={20} />
                    Clock In
                  </>
                ) : (
                  <>
                    <LogOut size={20} />
                    Clock Out
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}