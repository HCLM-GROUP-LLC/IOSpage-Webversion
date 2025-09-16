import { useState, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Separator } from './ui/separator';
import { ImprovedRestaurantLayoutEditor } from './ImprovedRestaurantLayoutEditor';
import { toast } from 'sonner@2.0.3';
import { 
  Upload, 
  Save
} from 'lucide-react';

interface RestaurantInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  logo?: File;
  themeColor: string;
}

interface LayoutItem {
  id: string;
  type: 'table-round' | 'table-square' | 'booth' | 'wall' | 'restroom' | 'bar' | 'custom' | 'label';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  name: string;
  capacity?: number;
  status?: 'available' | 'occupied' | 'reserved' | 'needs-cleaning';
  tableNumber?: string;
  locked: boolean;
  layer: number;
  color?: string;
}

interface MyRestaurantContentProps {
  onClose?: () => void;
}

export function MyRestaurantContent({ onClose }: MyRestaurantContentProps) {
  const [activeTab, setActiveTab] = useState('basic');
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo>({
    name: 'Restaurant Name',
    address: '123 Main Street, City, State 12345',
    phone: '(555) 123-4567',
    email: 'contact@restaurant.com',
    taxId: '12-3456789',
    themeColor: 'neutral'
  });
  
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [layoutItems, setLayoutItems] = useState<LayoutItem[]>([]);
  const [showLayoutEditor, setShowLayoutEditor] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const themeColors = [
    { id: 'neutral', name: 'Neutral Gray', color: '#6b7280' },
    { id: 'slate', name: 'Slate', color: '#475569' },
    { id: 'stone', name: 'Stone', color: '#57534e' },
    { id: 'zinc', name: 'Zinc', color: '#52525b' }
  ];



  const handleInfoChange = (field: keyof RestaurantInfo, value: string) => {
    setRestaurantInfo(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setRestaurantInfo(prev => ({ ...prev, logo: file }));
      setHasUnsavedChanges(true);
      toast('Logo uploaded successfully');
    }
  };

  const handleSave = () => {
    toast('Restaurant information saved successfully!');
    setHasUnsavedChanges(false);
  };

  const handleCancel = () => {
    setHasUnsavedChanges(false);
    toast('Changes discarded');
  };

  const handleLayoutSave = (layout: LayoutItem[]) => {
    setLayoutItems(layout);
    setHasUnsavedChanges(true);
    toast('Layout saved successfully!');
  };

  const handleOpenLayoutEditor = () => {
    setShowLayoutEditor(true);
  };

  const handleCloseLayoutEditor = () => {
    setShowLayoutEditor(false);
  };

  // Show layout editor if active
  if (showLayoutEditor) {
    return (
      <ImprovedRestaurantLayoutEditor
        onBack={handleCloseLayoutEditor}
        onSave={handleLayoutSave}
        initialLayout={layoutItems}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">My Restaurant</h1>
            <p className="text-muted-foreground">Manage restaurant information and layout design</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          {/* Tab Navigation */}
          <div className="border-b border-border bg-card px-6">
            <TabsList className="h-14">
              <TabsTrigger value="basic" className="px-6">Basic Information</TabsTrigger>
              <TabsTrigger value="layout" className="px-6">Restaurant Layout Design</TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {/* Basic Information Tab */}
            <TabsContent value="basic" className="h-full p-6 m-0">
              <div className="max-w-4xl mx-auto space-y-8">
                {/* Restaurant Details Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>Restaurant Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Restaurant Name</Label>
                        <Input
                          id="name"
                          value={restaurantInfo.name}
                          onChange={(e) => handleInfoChange('name', e.target.value)}
                          placeholder="Enter restaurant name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={restaurantInfo.phone}
                          onChange={(e) => handleInfoChange('phone', e.target.value)}
                          placeholder="(555) 123-4567"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={restaurantInfo.address}
                        onChange={(e) => handleInfoChange('address', e.target.value)}
                        placeholder="123 Main Street, City, State 12345"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={restaurantInfo.email}
                          onChange={(e) => handleInfoChange('email', e.target.value)}
                          placeholder="contact@restaurant.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="taxId">Tax ID</Label>
                        <Input
                          id="taxId"
                          value={restaurantInfo.taxId}
                          onChange={(e) => handleInfoChange('taxId', e.target.value)}
                          placeholder="12-3456789"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Logo Upload */}
                <Card>
                  <CardHeader>
                    <CardTitle>Restaurant Logo</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div 
                      className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-medium mb-2">
                        {restaurantInfo.logo ? restaurantInfo.logo.name : 'Upload Restaurant Logo'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Drag and drop your logo here, or click to browse
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Supports PNG, JPG up to 10MB
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </CardContent>
                </Card>

                {/* Theme Color Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle>Branding</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Label>Theme Color</Label>
                      <RadioGroup 
                        value={restaurantInfo.themeColor} 
                        onValueChange={(value) => handleInfoChange('themeColor', value)}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4"
                      >
                        {themeColors.map((color) => (
                          <div key={color.id} className="flex items-center space-x-3">
                            <RadioGroupItem value={color.id} id={color.id} />
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-6 h-6 rounded-full border border-border"
                                style={{ backgroundColor: color.color }}
                              />
                              <Label htmlFor={color.id} className="cursor-pointer">
                                {color.name}
                              </Label>
                            </div>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Layout Design Tab */}
            <TabsContent value="layout" className="h-full p-6 m-0">
              <div className="max-w-4xl mx-auto h-full flex items-center justify-center">
                <Card className="w-full max-w-2xl">
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Restaurant Layout Designer</CardTitle>
                    <p className="text-muted-foreground">
                      Create and customize your restaurant's floor plan with our advanced layout editor
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {layoutItems.length > 0 && (
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">Current Layout</p>
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{layoutItems.length} items placed</span>
                          <Button variant="outline" size="sm" onClick={handleOpenLayoutEditor}>
                            Edit Layout
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      <h3 className="font-medium">Features</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                          <div>
                            <p className="font-medium">Drag & Drop Interface</p>
                            <p className="text-muted-foreground">Easily place tables, walls, and fixtures</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                          <div>
                            <p className="font-medium">Full Editing Controls</p>
                            <p className="text-muted-foreground">Move, resize, rotate, and customize items</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                          <div>
                            <p className="font-medium">Undo/Redo History</p>
                            <p className="text-muted-foreground">Complete action history with keyboard shortcuts</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                          <div>
                            <p className="font-medium">Touch Optimized</p>
                            <p className="text-muted-foreground">Designed for iPad and touch devices</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button 
                        onClick={handleOpenLayoutEditor} 
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        {layoutItems.length > 0 ? 'Edit Restaurant Layout' : 'Create Restaurant Layout'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Bottom Action Buttons - Only show for Basic Info tab */}
      {activeTab === 'basic' && (
        <div className="border-t border-border bg-card p-6">
          <div className="max-w-4xl mx-auto flex justify-end gap-3">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!hasUnsavedChanges}>
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}