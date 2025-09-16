import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Settings, Utensils, Grid3X3, Wrench } from 'lucide-react';

interface ModeSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMode: 'front' | 'table' | 'custom';
  onModeChange: (mode: 'front' | 'table' | 'custom') => void;
}

export function ModeSettingsDialog({ 
  open, 
  onOpenChange, 
  currentMode, 
  onModeChange
}: ModeSettingsDialogProps) {
  const [selectedMode, setSelectedMode] = useState(currentMode);

  const modes = [
    {
      id: 'front' as const,
      name: 'Front Mode',
      description: 'Three large buttons for Dine-In, To-Go, and Reservations. Ideal for food trucks, kiosks, or non-table layouts.',
      icon: Utensils,
      features: ['Large touch buttons', 'Quick service types', 'Simple navigation', 'Mobile-friendly']
    },
    {
      id: 'table' as const,
      name: 'Table Mode',
      description: 'Direct table layout display. Staff enter PIN to select tables for ordering, billing, or clearing.',
      icon: Grid3X3,
      features: ['Visual table layout', 'Table status tracking', 'PIN-protected access', 'Full-service restaurants']
    },
    {
      id: 'custom' as const,
      name: 'Custom Mode',
      description: 'Reserved for future extensions such as "Quick Checkout Mode" or "Takeout Mode".',
      icon: Wrench,
      features: ['Future extensions', 'Customizable workflow', 'Advanced features', 'Coming soon'],
      disabled: true
    }
  ];

  const handleConfirm = () => {
    onModeChange(selectedMode);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setSelectedMode(currentMode);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings size={20} />
            Main Screen Mode Settings
          </DialogTitle>
          <DialogDescription>
            Configure the main screen operating mode for your POS system
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Current mode: <Badge variant="secondary">{currentMode.charAt(0).toUpperCase() + currentMode.slice(1)} Mode</Badge>
              </p>
            </div>
          </div>

          <RadioGroup value={selectedMode} onValueChange={(value) => setSelectedMode(value as any)}>
            <div className="space-y-4">
              {modes.map((mode) => {
                const Icon = mode.icon;
                return (
                  <Card 
                    key={mode.id}
                    className={`cursor-pointer transition-colors ${
                      selectedMode === mode.id ? 'ring-2 ring-primary' : ''
                    } ${mode.disabled ? 'opacity-60' : 'hover:bg-accent'}`}
                    onClick={() => !mode.disabled && setSelectedMode(mode.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        <RadioGroupItem 
                          value={mode.id} 
                          id={mode.id}
                          disabled={mode.disabled}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon size={18} />
                            <CardTitle className="text-base">{mode.name}</CardTitle>
                            {mode.disabled && (
                              <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
                            )}
                          </div>
                          <CardDescription className="text-sm">
                            {mode.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex flex-wrap gap-2">
                        {mode.features.map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </RadioGroup>

          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleCancel} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm}
              disabled={selectedMode === currentMode}
              className="flex-1"
            >
              {selectedMode === currentMode ? 'No Changes' : 'Apply Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}