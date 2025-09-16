import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { User, Lock } from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  pin: string;
}

interface StaffLoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStaffSelect: (staff: StaffMember) => void;
  currentStaff: StaffMember;
}

export function StaffLoginDialog({ 
  open, 
  onOpenChange, 
  onStaffSelect, 
  currentStaff 
}: StaffLoginDialogProps) {
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  // Mock staff data
  const staffMembers: StaffMember[] = [
    { id: '1', name: 'John Smith', role: 'Manager', pin: '0000' },
    { id: '2', name: 'Sarah Johnson', role: 'Server', pin: '0000' },
    { id: '3', name: 'Mike Chen', role: 'Cook', pin: '0000' },
    { id: '4', name: 'Emma Davis', role: 'Server', pin: '0000' },
  ];

  const handlePinSubmit = () => {
    if (!selectedStaff) return;
    
    if (pin === selectedStaff.pin) {
      onStaffSelect(selectedStaff);
      onOpenChange(false);
      setPin('');
      setError('');
      setSelectedStaff(null);
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    }
  };

  const handleStaffSelect = (staff: StaffMember) => {
    if (staff.id === currentStaff.id) {
      onOpenChange(false);
      return;
    }
    setSelectedStaff(staff);
    setError('');
    setPin('');
  };

  const handleBack = () => {
    setSelectedStaff(null);
    setPin('');
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User size={20} />
            {selectedStaff ? 'Enter PIN' : 'Switch Staff Member'}
          </DialogTitle>
          <DialogDescription>
            {selectedStaff 
              ? 'Enter your 4-digit PIN to confirm staff switch'
              : 'Select a staff member to switch to'
            }
          </DialogDescription>
        </DialogHeader>

        {!selectedStaff ? (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Current: <Badge variant="secondary">{currentStaff.name}</Badge>
            </div>
            
            <div className="grid gap-3">
              {staffMembers.map((staff) => (
                <Card 
                  key={staff.id}
                  className={`cursor-pointer transition-colors hover:bg-accent ${
                    staff.id === currentStaff.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => handleStaffSelect(staff)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={staff.avatar} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {staff.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium">{staff.name}</div>
                        <div className="text-sm text-muted-foreground">{staff.role}</div>
                      </div>
                      {staff.id === currentStaff.id && (
                        <Badge variant="default">Current</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <Avatar className="w-16 h-16 mx-auto mb-3">
                <AvatarImage src={selectedStaff.avatar} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {selectedStaff.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-semibold">{selectedStaff.name}</h3>
              <p className="text-sm text-muted-foreground">{selectedStaff.role}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pin" className="flex items-center gap-2">
                  <Lock size={14} />
                  Enter PIN
                </Label>
                <Input
                  id="pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  maxLength={4}
                  className="text-center text-lg tracking-widest"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handlePinSubmit();
                  }}
                />
                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleBack} className="flex-1">
                  Back
                </Button>
                <Button 
                  onClick={handlePinSubmit} 
                  disabled={pin.length !== 4}
                  className="flex-1"
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}