import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ExternalLink } from 'lucide-react';
import { AuthHeader } from './AuthHeader';

interface DeviceCodeLoginProps {
  onBindDevice: (code: string) => void;
  onBack: () => void;
  error?: string;
}

export function DeviceCodeLogin({ onBindDevice, onBack, error }: DeviceCodeLoginProps) {
  const [deviceCode, setDeviceCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (deviceCode.trim()) {
      onBindDevice(deviceCode.trim());
    }
  };

  const handleGetCodeHelp = () => {
    // In a real app, this would open the dashboard help
    window.open('/dashboard/devices', '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Instructions */}
          <div className="text-center lg:text-left space-y-6">
            <div className="space-y-4">
              <h1 className="text-3xl lg:text-4xl font-bold">Device Binding</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Enter the device code from your web dashboard to securely 
                bind this device to your SIMPAL POS account.
              </p>
            </div>
            
            <div className="space-y-4 text-left">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <h3 className="font-semibold">How to get your device code:</h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>1. Open your SIMPAL POS web dashboard</p>
                  <p>2. Navigate to Device Management</p>
                  <p>3. Click "Add New Device"</p>
                  <p>4. Copy the generated device code</p>
                </div>
              </div>
              
              <button
                onClick={handleGetCodeHelp}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2 underline"
              >
                Open Web Dashboard
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Right side - Code input */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md">
              <CardHeader className="text-center">
                <CardTitle>Enter Device Code</CardTitle>
                <p className="text-muted-foreground">
                  Enter the device code provided by your administrator
                </p>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder="Enter Device Code"
                      value={deviceCode}
                      onChange={(e) => setDeviceCode(e.target.value)}
                      className="h-14 text-center text-lg font-mono tracking-wider"
                      autoFocus
                    />
                    {error && (
                      <p className="text-destructive text-sm text-center">{error}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-14 text-lg"
                    size="lg"
                    disabled={!deviceCode.trim()}
                  >
                    Bind Device
                  </Button>
                </form>

                <Button
                  onClick={onBack}
                  variant="ghost"
                  className="w-full"
                >
                  Back
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}