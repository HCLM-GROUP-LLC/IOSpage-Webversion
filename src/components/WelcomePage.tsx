import { Button } from "./ui/button";

interface WelcomePageProps {
  onEnterPOS: () => void;
}

export function WelcomePage({ onEnterPOS }: WelcomePageProps) {
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-background text-center px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-2xl">Welcome to Simapl POS, We make it simple for you.</h1>
        
        <Button onClick={onEnterPOS} className="h-12 px-8">
          Enter POS
        </Button>
      </div>
    </div>
  );
}