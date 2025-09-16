import { Home, Settings, HelpCircle, MessageSquare } from 'lucide-react';

interface AuthNavigationProps {
  onReturnHome?: () => void;
}

export function AuthNavigation({ onReturnHome }: AuthNavigationProps) {
  return (
    <div className="fixed left-0 top-0 h-full w-20 bg-sidebar border-r border-sidebar-border flex flex-col items-center py-6">
      {/* Top Section - Profile/Restaurant */}
      <div className="mb-8">
        <div className="w-12 h-12 bg-sidebar-primary rounded-lg flex items-center justify-center">
          <span className="text-sidebar-primary-foreground font-medium">POS</span>
        </div>
      </div>

      {/* Middle Section - Main Navigation */}
      <nav className="flex-1 flex flex-col items-center space-y-4">
        <button 
          onClick={onReturnHome}
          className="w-12 h-12 rounded-lg hover:bg-sidebar-accent transition-colors flex items-center justify-center group"
          title="Home"
        >
          <Home className="w-5 h-5 text-sidebar-foreground group-hover:text-sidebar-accent-foreground" />
        </button>
      </nav>

      {/* Bottom Section - Settings & Help */}
      <div className="flex flex-col items-center space-y-4">
        <button 
          className="w-12 h-12 rounded-lg hover:bg-sidebar-accent transition-colors flex items-center justify-center group"
          title="Settings"
        >
          <Settings className="w-5 h-5 text-sidebar-foreground group-hover:text-sidebar-accent-foreground" />
        </button>
        
        <button 
          className="w-12 h-12 rounded-lg hover:bg-sidebar-accent transition-colors flex items-center justify-center group"
          title="Help"
        >
          <HelpCircle className="w-5 h-5 text-sidebar-foreground group-hover:text-sidebar-accent-foreground" />
        </button>
        
        <button 
          className="w-12 h-12 rounded-lg hover:bg-sidebar-accent transition-colors flex items-center justify-center group"
          title="Feedback"
        >
          <MessageSquare className="w-5 h-5 text-sidebar-foreground group-hover:text-sidebar-accent-foreground" />
        </button>
      </div>
    </div>
  );
}