import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { AuthHeader } from './AuthHeader';

interface LoginSelectionProps {
  onSignIn: () => void;
  onRegister: () => void;
}

export function LoginSelection({ onSignIn, onRegister }: LoginSelectionProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />
      
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Welcome content */}
          <div className="text-center lg:text-left space-y-6">
            <div className="space-y-4">
              <h1 className="text-3xl lg:text-4xl font-bold">Welcome to Your POS</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Set up your point of sale device to start processing transactions. 
                Connect with your existing account or create a new one.
              </p>
            </div>
            
            <div className="space-y-3 text-left">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">Secure device binding</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">Real-time transaction processing</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">Employee access management</span>
              </div>
            </div>
          </div>
          
          {/* Right side - Action card */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md">
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <h2 className="text-xl font-semibold mb-2">Device Activation</h2>
                </div>
                
                <div className="space-y-4">
                  <Button
                    onClick={onSignIn}
                    className="w-full h-14 text-lg"
                    size="lg"
                  >
                    Sign in with Device Code
                  </Button>

                  <Button
                    onClick={onRegister}
                    variant="outline"
                    className="w-full h-14 text-lg"
                    size="lg"
                  >
                    Register via Web Dashboard
                  </Button>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    SIMPALPOS iOS can only be activated with a device code
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}