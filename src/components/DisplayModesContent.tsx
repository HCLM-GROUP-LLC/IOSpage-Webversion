import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { DisplayLanguagesContent } from './DisplayLanguagesContent';
import { ModeSettingsDialog } from './ModeSettingsDialog';
import { toast } from 'sonner@2.0.3';
import { 
  Monitor, 
  Moon, 
  Sun, 
  Users, 
  Settings,
  Tablet,
  ArrowLeft,
  Save,
  Globe,
  Utensils,
  Grid3X3,
  Wrench
} from 'lucide-react';

interface DisplaySettings {
  customerDisplayTotals: boolean;
  customerDisplayPromotions: boolean;
  kioskMode: boolean;
}

interface DisplayModesContentProps {
  onPageChange?: (page: string) => void;
  currentMode?: 'front' | 'table' | 'custom';
  onModeChange?: (mode: 'front' | 'table' | 'custom') => void;
}

export function DisplayModesContent({ 
  onPageChange,
  currentMode = 'front',
  onModeChange
}: DisplayModesContentProps) {
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [settings, setSettings] = useState<DisplaySettings>({
    customerDisplayTotals: true,
    customerDisplayPromotions: true,
    kioskMode: false
  });
  const [modeSettingsOpen, setModeSettingsOpen] = useState(false);

  const [hasChanges, setHasChanges] = useState(false);

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('more');
    }
  };

  const handleSettingChange = (key: keyof DisplaySettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const handleDarkModeToggle = (checked: boolean) => {
    // Add transition class before toggling
    document.documentElement.style.transition = 'all 0.3s ease';
    
    // Apply dark mode immediately
    if (checked) {
      document.documentElement.classList.add('dark');
      toast('Dark mode enabled');
    } else {
      document.documentElement.classList.remove('dark');
      toast('Light mode enabled');
    }
    
    // Update state
    setDarkMode(checked);
    
    // Remove transition after animation completes
    setTimeout(() => {
      document.documentElement.style.transition = '';
    }, 300);
  };

  const handleApplyChanges = () => {
    // Apply non-dark-mode settings only
    toast('Display settings applied!');
    setHasChanges(false);
  };

  const handleCancel = () => {
    // Reset to current actual state (excluding dark mode)
    setSettings({
      customerDisplayTotals: true,
      customerDisplayPromotions: true,
      kioskMode: false
    });
    setHasChanges(false);
    toast('Changes cancelled');
  };

  const handleModeChange = (mode: 'front' | 'table' | 'custom') => {
    if (onModeChange) {
      onModeChange(mode);
      toast(`Switched to ${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode`);
    }
  };

  const getModeIcon = (mode: 'front' | 'table' | 'custom') => {
    switch (mode) {
      case 'front': return Utensils;
      case 'table': return Grid3X3;
      case 'custom': return Wrench;
      default: return Settings;
    }
  };

  const getModeInfo = (mode: 'front' | 'table' | 'custom') => {
    switch (mode) {
      case 'front':
        return {
          name: 'Front Mode',
          description: 'Large touch buttons for Dine-In, To-Go, Delivery, and Reservations'
        };
      case 'table':
        return {
          name: 'Table Mode', 
          description: 'Direct table layout display with PIN-protected table selection'
        };
      case 'custom':
        return {
          name: 'Custom Mode',
          description: 'Reserved for future extensions and customizable workflows'
        };
      default:
        return { name: 'Unknown Mode', description: 'Mode not recognized' };
    }
  };

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header with Back and Save buttons */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Monitor className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Display & Languages</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure display settings, operational modes, and language preferences
                </p>
              </div>
            </div>
            
            {hasChanges && (
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleApplyChanges}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Content with Tabs */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Tabs defaultValue="display" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="display" className="gap-2">
                  <Monitor className="h-4 w-4" />
                  Display & Modes
                </TabsTrigger>
                <TabsTrigger value="language" className="gap-2">
                  <Globe className="h-4 w-4" />
                  Languages & Input
                </TabsTrigger>
              </TabsList>

              {/* Display & Modes Tab */}
              <TabsContent value="display" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {/* Mode Switch Card */}
                  <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                          {(() => {
                            const ModeIcon = getModeIcon(currentMode);
                            return <ModeIcon className="h-5 w-5" />;
                          })()}
                        </div>
                        <span>Operating Mode</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Configure the main screen layout and interaction mode
                      </p>
                      
                      {/* Current Mode Display */}
                      <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                        <div className="flex items-center gap-3 mb-2">
                          {(() => {
                            const ModeIcon = getModeIcon(currentMode);
                            return <ModeIcon className="h-4 w-4 text-muted-foreground" />;
                          })()}
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{getModeInfo(currentMode).name}</span>
                            <Badge variant="secondary" className="text-xs">
                              Current
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {getModeInfo(currentMode).description}
                        </p>
                      </div>

                      {/* Switch Mode Button */}
                      <Button
                        variant="outline"
                        onClick={() => setModeSettingsOpen(true)}
                        className="w-full gap-2 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700 transition-all duration-200"
                      >
                        <Settings className="h-4 w-4" />
                        Configure Mode
                      </Button>

                      <div className="text-xs text-muted-foreground text-center">
                        Switch between Front, Table, and Custom modes
                      </div>
                    </CardContent>
                  </Card>
                  {/* Dark Mode / Light Mode Card */}
                  <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-all duration-300 ${darkMode ? 'bg-slate-800 text-slate-200' : 'bg-amber-50 text-amber-600'}`}>
                          {darkMode ? (
                            <Moon className="h-5 w-5" />
                          ) : (
                            <Sun className="h-5 w-5" />
                          )}
                        </div>
                        <span>Theme Mode</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Switch between light and dark themes for optimal viewing
                      </p>
                      
                      {/* Enhanced Toggle Section */}
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/30 transition-all duration-200 hover:bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className={`p-1.5 rounded-full transition-all duration-300 ${darkMode ? 'bg-slate-700' : 'bg-amber-100'}`}>
                            {darkMode ? (
                              <Moon className="h-4 w-4 text-slate-300" />
                            ) : (
                              <Sun className="h-4 w-4 text-amber-600" />
                            )}
                          </div>
                          <div>
                            <Label 
                              htmlFor="dark-mode" 
                              className="cursor-pointer transition-colors duration-200 hover:text-foreground"
                            >
                              {darkMode ? 'Dark Mode' : 'Light Mode'}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {darkMode 
                                ? 'Reduced eye strain in low light'
                                : 'Enhanced visibility in bright light'
                              }
                            </p>
                          </div>
                        </div>
                        <Switch
                          id="dark-mode"
                          checked={darkMode}
                          onCheckedChange={handleDarkModeToggle}
                          className="data-[state=checked]:bg-slate-600 data-[state=unchecked]:bg-amber-200 transition-all duration-300 scale-110 hover:scale-115"
                        />
                      </div>

                      {/* Status Indicator */}
                      <div className={`text-center py-2 px-3 rounded-md text-xs transition-all duration-300 ${
                        darkMode 
                          ? 'bg-slate-900/50 text-slate-300 border border-slate-700' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        <span className="inline-flex items-center gap-1.5">
                          <div className={`w-2 h-2 rounded-full transition-all duration-300 ${darkMode ? 'bg-slate-400' : 'bg-amber-500'}`}></div>
                          Theme applied instantly
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Customer Display Settings Card */}
                  <Card className="border-border/50 shadow-sm">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                          <Users className="h-5 w-5" />
                        </div>
                        <span>Customer Display</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Control what information is shown on customer-facing displays
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="show-totals" className="text-sm">
                            Show Totals
                          </Label>
                          <Switch
                            id="show-totals"
                            checked={settings.customerDisplayTotals}
                            onCheckedChange={(checked) => handleSettingChange('customerDisplayTotals', checked)}
                            className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <Label htmlFor="show-promotions" className="text-sm">
                            Show Promotions
                          </Label>
                          <Switch
                            id="show-promotions"
                            checked={settings.customerDisplayPromotions}
                            onCheckedChange={(checked) => handleSettingChange('customerDisplayPromotions', checked)}
                            className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background"
                          />
                        </div>
                      </div>

                      <div className="text-xs text-muted-foreground">
                        Configure customer-facing display content
                      </div>
                    </CardContent>
                  </Card>

                  {/* Kiosk Mode Card */}
                  <Card className="border-border/50 shadow-sm">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-50 text-green-600">
                          <Tablet className="h-5 w-5" />
                        </div>
                        <span>Kiosk Mode</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Enable self-service mode for customer ordering
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="kiosk-mode" className="flex items-center gap-2">
                          {settings.kioskMode ? 'Enabled' : 'Disabled'}
                        </Label>
                        <Switch
                          id="kiosk-mode"
                          checked={settings.kioskMode}
                          onCheckedChange={(checked) => handleSettingChange('kioskMode', checked)}
                          className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background"
                        />
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {settings.kioskMode 
                          ? 'Customers can place orders directly. Staff functions are hidden.'
                          : 'Full staff interface with all management features available.'
                        }
                      </div>

                      {settings.kioskMode && (
                        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <p className="text-xs text-blue-800 dark:text-blue-300">
                            <strong>Note:</strong> In kiosk mode, administrative functions require staff PIN authentication.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Additional Display Settings */}
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Additional Display Options
                  </h3>
                  
                  <Card className="border-border/50 shadow-sm">
                    <CardContent className="pt-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-3">
                          <Label className="text-sm font-medium">Screen Brightness</Label>
                          <p className="text-xs text-muted-foreground">
                            Adjust display brightness for optimal visibility
                          </p>
                          <div className="h-2 bg-muted rounded-full relative">
                            <div className="h-2 bg-primary rounded-full w-3/4"></div>
                          </div>
                          <div className="text-xs text-muted-foreground">75% brightness</div>
                        </div>

                        <div className="space-y-3">
                          <Label className="text-sm font-medium">Screen Timeout</Label>
                          <p className="text-xs text-muted-foreground">
                            Set automatic screen timeout duration
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-medium">Never timeout</div>
                            <div className="text-xs text-muted-foreground">(Recommended for POS)</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Languages & Input Tab */}
              <TabsContent value="language" className="space-y-6">
                <DisplayLanguagesContent />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Mode Settings Dialog */}
      <ModeSettingsDialog
        open={modeSettingsOpen}
        onOpenChange={setModeSettingsOpen}
        currentMode={currentMode}
        onModeChange={handleModeChange}
      />
    </div>
  );
}