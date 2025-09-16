import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  Receipt, 
  Settings, 
  Building2, 
  Type, 
  FileText,
  RotateCcw
} from 'lucide-react';

interface ReceiptSettings {
  showLogo: boolean;
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  fontSize: 'small' | 'medium' | 'large';
  footerNote: string;
  showItemizedPrices: boolean;
  showTaxes: boolean;
  showDiscounts: boolean;
}

export function ReceiptSettingsContent() {
  const [settings, setSettings] = useState<ReceiptSettings>({
    showLogo: true,
    businessName: 'Restaurant Name',
    businessAddress: '123 Main Street, City, State 12345',
    businessPhone: '(555) 123-4567',
    fontSize: 'medium',
    footerNote: 'Thank you for your business!\nVisit us again soon!',
    showItemizedPrices: true,
    showTaxes: true,
    showDiscounts: true
  });

  const handleSettingChange = (key: keyof ReceiptSettings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    toast('Receipt template saved successfully!');
  };

  const handleReset = () => {
    setSettings({
      showLogo: true,
      businessName: 'Restaurant Name',
      businessAddress: '123 Main Street, City, State 12345',
      businessPhone: '(555) 123-4567',
      fontSize: 'medium',
      footerNote: 'Thank you for your business!\nVisit us again soon!',
      showItemizedPrices: true,
      showTaxes: true,
      showDiscounts: true
    });
    toast('Receipt template reset to default settings');
  };

  const getFontSizeClass = () => {
    switch (settings.fontSize) {
      case 'small': return 'text-xs';
      case 'large': return 'text-base';
      default: return 'text-sm';
    }
  };

  const mockReceiptData = {
    orderNumber: 'ORD-123456',
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString(),
    items: [
      { name: 'Classic Burger', price: 14.99, quantity: 2 },
      { name: 'French Fries', price: 6.99, quantity: 1 },
      { name: 'Coca Cola', price: 2.99, quantity: 2 }
    ],
    subtotal: 42.95,
    discount: settings.showDiscounts ? 4.30 : 0,
    tax: settings.showTaxes ? 3.44 : 0,
    total: 42.09
  };

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center gap-3 p-6">
            <Receipt className="h-7 w-7" />
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Receipt Settings</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Customize receipt template and printing options
              </p>
            </div>
          </div>
        </div>

        {/* Two-column Layout */}
        <div className="flex-1 flex">
          {/* Left Column - Receipt Preview */}
          <div className="flex-1 p-6">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Receipt Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="h-full flex items-center justify-center">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 bg-card max-w-sm w-full">
                    {/* Receipt Content */}
                    <div className={`${getFontSizeClass()} space-y-3 font-mono`}>
                      {/* Logo placeholder */}
                      {settings.showLogo && (
                        <div className="text-center">
                          <div className="h-12 w-24 bg-muted rounded mx-auto flex items-center justify-center text-xs text-muted-foreground">
                            LOGO
                          </div>
                        </div>
                      )}

                      {/* Business Info */}
                      <div className="text-center space-y-1">
                        <div className="font-bold">{settings.businessName}</div>
                        <div className="text-muted-foreground whitespace-pre-line">
                          {settings.businessAddress}
                        </div>
                        <div className="text-muted-foreground">{settings.businessPhone}</div>
                      </div>

                      <Separator />

                      {/* Order Info */}
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Order #:</span>
                          <span>{mockReceiptData.orderNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Date:</span>
                          <span>{mockReceiptData.date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Time:</span>
                          <span>{mockReceiptData.time}</span>
                        </div>
                      </div>

                      <Separator />

                      {/* Items */}
                      <div className="space-y-2">
                        {mockReceiptData.items.map((item, index) => (
                          <div key={index}>
                            <div className="flex justify-between">
                              <span>{item.quantity}x {item.name}</span>
                              {settings.showItemizedPrices && (
                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <Separator />

                      {/* Totals */}
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>${mockReceiptData.subtotal.toFixed(2)}</span>
                        </div>
                        {settings.showDiscounts && mockReceiptData.discount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount:</span>
                            <span>-${mockReceiptData.discount.toFixed(2)}</span>
                          </div>
                        )}
                        {settings.showTaxes && mockReceiptData.tax > 0 && (
                          <div className="flex justify-between">
                            <span>Tax:</span>
                            <span>${mockReceiptData.tax.toFixed(2)}</span>
                          </div>
                        )}
                        <Separator />
                        <div className="flex justify-between font-bold">
                          <span>Total:</span>
                          <span>${mockReceiptData.total.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Footer Note */}
                      {settings.footerNote && (
                        <>
                          <Separator />
                          <div className="text-center text-muted-foreground whitespace-pre-line">
                            {settings.footerNote}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Customization Options */}
          <div className="w-96 border-l border-border bg-card p-6 space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-5 w-5" />
              <h3 className="font-semibold">Customization Options</h3>
            </div>

            {/* Business Information */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Business Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-logo">Show Logo</Label>
                  <Switch
                    id="show-logo"
                    checked={settings.showLogo}
                    onCheckedChange={(checked) => handleSettingChange('showLogo', checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="business-name">Business Name</Label>
                  <Input
                    id="business-name"
                    value={settings.businessName}
                    onChange={(e) => handleSettingChange('businessName', e.target.value)}
                    placeholder="Enter business name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="business-address">Business Address</Label>
                  <Textarea
                    id="business-address"
                    value={settings.businessAddress}
                    onChange={(e) => handleSettingChange('businessAddress', e.target.value)}
                    placeholder="Enter business address"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="business-phone">Phone Number</Label>
                  <Input
                    id="business-phone"
                    value={settings.businessPhone}
                    onChange={(e) => handleSettingChange('businessPhone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Formatting Options */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  Formatting
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="font-size">Font Size</Label>
                  <Select
                    value={settings.fontSize}
                    onValueChange={(value: 'small' | 'medium' | 'large') => 
                      handleSettingChange('fontSize', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="footer-note">Footer Note</Label>
                  <Textarea
                    id="footer-note"
                    value={settings.footerNote}
                    onChange={(e) => handleSettingChange('footerNote', e.target.value)}
                    placeholder="Enter footer message"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Display Options */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Display Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-prices">Show Itemized Prices</Label>
                  <Switch
                    id="show-prices"
                    checked={settings.showItemizedPrices}
                    onCheckedChange={(checked) => handleSettingChange('showItemizedPrices', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-taxes">Show Taxes</Label>
                  <Switch
                    id="show-taxes"
                    checked={settings.showTaxes}
                    onCheckedChange={(checked) => handleSettingChange('showTaxes', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-discounts">Show Discounts</Label>
                  <Switch
                    id="show-discounts"
                    checked={settings.showDiscounts}
                    onCheckedChange={(checked) => handleSettingChange('showDiscounts', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="border-t border-border bg-card p-6">
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Default
            </Button>
            <Button onClick={handleSave}>
              Save Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}