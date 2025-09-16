import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { AuthHeader } from './AuthHeader';

interface LoginErrorProps {
  onRetry: () => void;
  onBack: () => void;
}

export function LoginError({ onRetry, onBack }: LoginErrorProps) {
  const handleGetCodeHelp = () => {
    // In a real app, this would open the dashboard help
    window.open('/dashboard/devices', '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Error explanation */}
          <div className="text-center lg:text-left space-y-6">
            <div className="space-y-4">
              <h1 className="text-3xl lg:text-4xl font-bold text-destructive">Authentication Error</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We couldn't bind your device with the provided code. This usually happens when the code is invalid or has expired.
              </p>
            </div>
            
            <div className="space-y-4 text-left">
              <div className="bg-destructive/5 border border-destructive/20 p-4 rounded-lg space-y-2">
                <h3 className="font-semibold text-destructive">Common issues:</h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• Device code has expired (codes expire after 10 minutes)</p>
                  <p>• Code was entered incorrectly</p>
                  <p>• Code has already been used</p>
                  <p>• Network connectivity issues</p>
                </div>
              </div>
              
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Next steps:</h3>
                <p className="text-sm text-muted-foreground">
                  Generate a new device code from your web dashboard and try again.
                </p>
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
          
          {/* Right side - Action card */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-destructive" />
                  </div>
                </div>
                <CardTitle className="text-destructive">Device Code Error</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <Alert className="border-destructive/50 bg-destructive/5">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <AlertDescription className="text-destructive">
                    Invalid or expired device code.
                  </AlertDescription>
                </Alert>

                <div className="text-center space-y-2">
                  <p className="text-muted-foreground text-sm">
                    Please contact your administrator to regenerate a code in Dashboard → Devices.
                  </p>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={onRetry}
                    className="w-full h-14 text-lg"
                    size="lg"
                  >
                    Retry
                  </Button>

                  <Button
                    onClick={onBack}
                    variant="outline"
                    className="w-full"
                  >
                    Back
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}