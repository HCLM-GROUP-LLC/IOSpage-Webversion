import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft,
  Receipt,
  Percent,
  DollarSign,
  Calculator,
  Save,
  RotateCcw,
  Settings,
  Eye,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

interface TaxServiceChargesContentProps {
  onPageChange?: (page: string) => void;
}

interface TaxSettings {
  enabled: boolean;
  type: 'percentage' | 'fixed';
  value: number;
  name: string;
  description: string;
}

interface ServiceChargeSettings {
  enabled: boolean;
  type: 'percentage' | 'fixed';
  value: number;
  name: string;
  description: string;
}

export function TaxServiceChargesContent({ onPageChange }: TaxServiceChargesContentProps) {
  // Initialize with Houston, TX default tax rate
  const [taxSettings, setTaxSettings] = useState<TaxSettings>({
    enabled: true,
    type: 'percentage',
    value: 8.25,
    name: 'Sales Tax',
    description: 'Houston, TX sales tax rate'
  });

  const [serviceChargeSettings, setServiceChargeSettings] = useState<ServiceChargeSettings>({
    enabled: false,
    type: 'percentage',
    value: 18.0,
    name: 'Service Charge',
    description: 'Automatic service charge for large parties'
  });

  // Store original values for cancel functionality
  const [originalTaxSettings, setOriginalTaxSettings] = useState<TaxSettings>(taxSettings);
  const [originalServiceChargeSettings, setOriginalServiceChargeSettings] = useState<ServiceChargeSettings>(serviceChargeSettings);

  // Sample order for preview
  const [sampleOrder] = useState({
    items: [
      { name: 'Grilled Salmon', price: 24.99, quantity: 1 },
      { name: 'Caesar Salad', price: 12.99, quantity: 1 },
      { name: 'House Wine', price: 8.99, quantity: 2 }
    ]
  });

  const [hasChanges, setHasChanges] = useState(false);

  // Check for changes
  useEffect(() => {
    const taxChanged = JSON.stringify(taxSettings) !== JSON.stringify(originalTaxSettings);
    const serviceChanged = JSON.stringify(serviceChargeSettings) !== JSON.stringify(originalServiceChargeSettings);
    setHasChanges(taxChanged || serviceChanged);
  }, [taxSettings, serviceChargeSettings, originalTaxSettings, originalServiceChargeSettings]);

  // Calculate preview totals
  const calculatePreview = () => {
    const subtotal = sampleOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let taxAmount = 0;
    if (taxSettings.enabled) {
      taxAmount = taxSettings.type === 'percentage' 
        ? (subtotal * taxSettings.value / 100)
        : taxSettings.value;
    }

    let serviceChargeAmount = 0;
    if (serviceChargeSettings.enabled) {
      serviceChargeAmount = serviceChargeSettings.type === 'percentage'
        ? (subtotal * serviceChargeSettings.value / 100)
        : serviceChargeSettings.value;
    }

    const total = subtotal + taxAmount + serviceChargeAmount;

    return {
      subtotal,
      taxAmount,
      serviceChargeAmount,
      total
    };
  };

  const preview = calculatePreview();

  const handleBack = () => {
    if (hasChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
        onPageChange?.('more');
      }
    } else {
      onPageChange?.('more');
    }
  };

  const handleSave = () => {
    // Here you would normally save to your backend/storage
    setOriginalTaxSettings({ ...taxSettings });
    setOriginalServiceChargeSettings({ ...serviceChargeSettings });
    setHasChanges(false);
    
    toast('Tax and service charge settings saved successfully');
    
    // Auto-reflect in Receipt Settings (future integration)
    console.log('Settings saved:', { taxSettings, serviceChargeSettings });
  };

  const handleCancel = () => {
    setTaxSettings({ ...originalTaxSettings });
    setServiceChargeSettings({ ...originalServiceChargeSettings });
    setHasChanges(false);
    toast('Changes cancelled');
  };

  const updateTaxSettings = (updates: Partial<TaxSettings>) => {
    setTaxSettings(prev => ({ ...prev, ...updates }));
  };

  const updateServiceChargeSettings = (updates: Partial<ServiceChargeSettings>) => {
    setServiceChargeSettings(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="flex h-full bg-background">
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Receipt className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Tax & Service Charges</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure sales tax and service charge settings
                </p>
              </div>
            </div>
            {hasChanges && (
              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                Unsaved Changes
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Settings Panel */}
              <div className="space-y-6">
                
                {/* Sales Tax Configuration */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Percent className="h-5 w-5" />
                        Sales Tax Configuration
                      </span>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={taxSettings.enabled}
                          onCheckedChange={(enabled) => updateTaxSettings({ enabled })}
                        />
                        <span className="text-sm text-muted-foreground">
                          {taxSettings.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tax-name">Tax Name</Label>
                      <Input
                        id="tax-name"
                        value={taxSettings.name}
                        onChange={(e) => updateTaxSettings({ name: e.target.value })}
                        disabled={!taxSettings.enabled}
                        className="focus:ring-2 focus:ring-ring/20 transition-all"
                        placeholder="e.g., Sales Tax, VAT, GST"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tax-description">Description</Label>
                      <Input
                        id="tax-description"
                        value={taxSettings.description}
                        onChange={(e) => updateTaxSettings({ description: e.target.value })}
                        disabled={!taxSettings.enabled}
                        className="focus:ring-2 focus:ring-ring/20 transition-all"
                        placeholder="e.g., Houston, TX sales tax rate"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Tax Type</Label>
                      <RadioGroup
                        value={taxSettings.type}
                        onValueChange={(value: 'percentage' | 'fixed') => updateTaxSettings({ type: value })}
                        disabled={!taxSettings.enabled}
                        className="flex gap-6"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="percentage" id="tax-percentage" />
                          <Label htmlFor="tax-percentage" className="flex items-center gap-1">
                            <Percent className="h-4 w-4" />
                            Percentage
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="fixed" id="tax-fixed" />
                          <Label htmlFor="tax-fixed" className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            Fixed Amount
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tax-value">
                        {taxSettings.type === 'percentage' ? 'Tax Rate (%)' : 'Tax Amount ($)'}
                      </Label>
                      <div className="relative">
                        <Input
                          id="tax-value"
                          type="number"
                          min="0"
                          step={taxSettings.type === 'percentage' ? '0.01' : '0.01'}
                          max={taxSettings.type === 'percentage' ? '100' : undefined}
                          value={taxSettings.value}
                          onChange={(e) => updateTaxSettings({ value: parseFloat(e.target.value) || 0 })}
                          disabled={!taxSettings.enabled}
                          className="focus:ring-2 focus:ring-ring/20 transition-all pl-8"
                          placeholder={taxSettings.type === 'percentage' ? '8.25' : '5.00'}
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {taxSettings.type === 'percentage' ? '%' : '$'}
                        </div>
                      </div>
                      {taxSettings.type === 'percentage' && (
                        <p className="text-xs text-muted-foreground">
                          Houston, TX default: 8.25% • Austin, TX: 8.25% • Dallas, TX: 8.25%
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Service Charge Configuration */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Calculator className="h-5 w-5" />
                        Service Charge Configuration
                      </span>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={serviceChargeSettings.enabled}
                          onCheckedChange={(enabled) => updateServiceChargeSettings({ enabled })}
                        />
                        <span className="text-sm text-muted-foreground">
                          {serviceChargeSettings.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="service-name">Service Charge Name</Label>
                      <Input
                        id="service-name"
                        value={serviceChargeSettings.name}
                        onChange={(e) => updateServiceChargeSettings({ name: e.target.value })}
                        disabled={!serviceChargeSettings.enabled}
                        className="focus:ring-2 focus:ring-ring/20 transition-all"
                        placeholder="e.g., Service Charge, Gratuity"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="service-description">Description</Label>
                      <Input
                        id="service-description"
                        value={serviceChargeSettings.description}
                        onChange={(e) => updateServiceChargeSettings({ description: e.target.value })}
                        disabled={!serviceChargeSettings.enabled}
                        className="focus:ring-2 focus:ring-ring/20 transition-all"
                        placeholder="e.g., Automatic service charge for large parties"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Service Charge Type</Label>
                      <RadioGroup
                        value={serviceChargeSettings.type}
                        onValueChange={(value: 'percentage' | 'fixed') => updateServiceChargeSettings({ type: value })}
                        disabled={!serviceChargeSettings.enabled}
                        className="flex gap-6"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="percentage" id="service-percentage" />
                          <Label htmlFor="service-percentage" className="flex items-center gap-1">
                            <Percent className="h-4 w-4" />
                            Percentage
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="fixed" id="service-fixed" />
                          <Label htmlFor="service-fixed" className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            Fixed Amount
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="service-value">
                        {serviceChargeSettings.type === 'percentage' ? 'Service Rate (%)' : 'Service Amount ($)'}
                      </Label>
                      <div className="relative">
                        <Input
                          id="service-value"
                          type="number"
                          min="0"
                          step={serviceChargeSettings.type === 'percentage' ? '0.01' : '0.01'}
                          max={serviceChargeSettings.type === 'percentage' ? '100' : undefined}
                          value={serviceChargeSettings.value}
                          onChange={(e) => updateServiceChargeSettings({ value: parseFloat(e.target.value) || 0 })}
                          disabled={!serviceChargeSettings.enabled}
                          className="focus:ring-2 focus:ring-ring/20 transition-all pl-8"
                          placeholder={serviceChargeSettings.type === 'percentage' ? '18.00' : '10.00'}
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {serviceChargeSettings.type === 'percentage' ? '%' : '$'}
                        </div>
                      </div>
                      {serviceChargeSettings.type === 'percentage' && (
                        <p className="text-xs text-muted-foreground">
                          Common rates: 15% • 18% • 20% • 22%
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Preview Panel */}
              <div className="space-y-6">
                <Card className="sticky top-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Receipt Preview
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      See how your settings affect the final receipt
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/30 rounded-lg p-4 font-mono text-sm">
                      <div className="text-center border-b border-border pb-2 mb-3">
                        <h3 className="font-semibold">Your Restaurant</h3>
                        <p className="text-xs text-muted-foreground">Sample Receipt</p>
                      </div>

                      <div className="space-y-2">
                        {sampleOrder.items.map((item, index) => (
                          <div key={index} className="flex justify-between">
                            <span>{item.quantity}x {item.name}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <Separator className="my-3" />

                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span>${preview.subtotal.toFixed(2)}</span>
                        </div>

                        {taxSettings.enabled && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>
                              {taxSettings.name} 
                              {taxSettings.type === 'percentage' && ` (${taxSettings.value}%)`}
                            </span>
                            <span>${preview.taxAmount.toFixed(2)}</span>
                          </div>
                        )}

                        {serviceChargeSettings.enabled && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>
                              {serviceChargeSettings.name}
                              {serviceChargeSettings.type === 'percentage' && ` (${serviceChargeSettings.value}%)`}
                            </span>
                            <span>${preview.serviceChargeAmount.toFixed(2)}</span>
                          </div>
                        )}
                      </div>

                      <Separator className="my-3" />

                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span>${preview.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                      <h4 className="font-medium mb-2">Configuration Summary</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center justify-between">
                          <span>Sales Tax:</span>
                          <Badge variant={taxSettings.enabled ? 'default' : 'secondary'} className="text-xs">
                            {taxSettings.enabled ? `${taxSettings.value}${taxSettings.type === 'percentage' ? '%' : '$'}` : 'Disabled'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Service Charge:</span>
                          <Badge variant={serviceChargeSettings.enabled ? 'default' : 'secondary'} className="text-xs">
                            {serviceChargeSettings.enabled ? `${serviceChargeSettings.value}${serviceChargeSettings.type === 'percentage' ? '%' : '$'}` : 'Disabled'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Integration Notice */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Settings className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <h4 className="font-medium">Auto-Integration</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          These settings will automatically reflect in Receipt Settings and all transaction calculations throughout the system.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-8 border-t border-border mt-8">
              <div className="text-sm text-muted-foreground">
                {hasChanges ? 'You have unsaved changes' : 'All changes saved'}
              </div>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                  disabled={!hasChanges}
                  className="hover:bg-muted/50 transition-colors"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="hover:bg-primary/90 transition-colors"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}