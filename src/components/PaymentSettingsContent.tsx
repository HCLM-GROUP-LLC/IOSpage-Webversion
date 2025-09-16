import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  CreditCard, 
  Smartphone, 
  Wallet, 
  Banknote, 
  Waves,
  QrCode,
  Settings,
  Shield
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  enabled: boolean;
  description: string;
}

interface PaymentProcessor {
  provider: string;
  apiKey: string;
  merchantId: string;
  environment: 'sandbox' | 'production';
}

export function PaymentSettingsContent() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: 'cash',
      name: 'Cash',
      icon: Banknote,
      enabled: true,
      description: 'Accept cash payments'
    },
    {
      id: 'credit-card',
      name: 'Credit Card',
      icon: CreditCard,
      enabled: true,
      description: 'Visa, Mastercard, American Express'
    },
    {
      id: 'debit-card',
      name: 'Debit Card',
      icon: CreditCard,
      enabled: true,
      description: 'PIN and signature debit cards'
    },
    {
      id: 'contactless',
      name: 'Contactless',
      icon: Waves,
      enabled: true,
      description: 'Tap-to-pay cards and mobile wallets'
    },
    {
      id: 'mobile-payment',
      name: 'Mobile Payment',
      icon: Smartphone,
      enabled: false,
      description: 'Apple Pay, Google Pay, Samsung Pay'
    },
    {
      id: 'digital-wallet',
      name: 'Digital Wallet',
      icon: Wallet,
      enabled: false,
      description: 'PayPal, Venmo, other digital wallets'
    },
    {
      id: 'qr-code',
      name: 'QR Code Payment',
      icon: QrCode,
      enabled: false,
      description: 'QR code-based payment systems'
    }
  ]);

  const [processorSettings, setProcessorSettings] = useState<PaymentProcessor>({
    provider: 'stripe',
    apiKey: '',
    merchantId: '',
    environment: 'sandbox'
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const togglePaymentMethod = (id: string) => {
    setPaymentMethods(prev => 
      prev.map(method => 
        method.id === id 
          ? { ...method, enabled: !method.enabled }
          : method
      )
    );
    setHasUnsavedChanges(true);
  };

  const handleProcessorChange = (field: keyof PaymentProcessor, value: string) => {
    setProcessorSettings(prev => ({
      ...prev,
      [field]: value
    }));
    setHasUnsavedChanges(true);
  };

  const handleSaveSettings = () => {
    // Simulate API call
    setTimeout(() => {
      toast('Payment settings saved successfully');
      setHasUnsavedChanges(false);
    }, 500);
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to cancel?')) {
        // Reset to original values
        setHasUnsavedChanges(false);
        toast('Changes discarded');
      }
    }
  };

  const enabledMethodsCount = paymentMethods.filter(method => method.enabled).length;

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="flex items-center justify-between p-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground flex items-center gap-3">
              <Settings className="h-7 w-7" />
              Payment Settings
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure payment methods and processor settings
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>{enabledMethodsCount} payment methods enabled</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 space-y-8">
        {/* Accepted Payment Methods Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Accepted Payment Methods</CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose which payment methods to accept at your restaurant
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <Card 
                    key={method.id} 
                    className={`transition-all duration-200 cursor-pointer hover:shadow-md ${
                      method.enabled 
                        ? 'ring-2 ring-primary bg-primary/5' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => togglePaymentMethod(method.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between space-x-3">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className={`p-2 rounded-lg ${
                            method.enabled 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm">{method.name}</h3>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              {method.description}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={method.enabled}
                          onCheckedChange={() => togglePaymentMethod(method.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Payment Processor Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Payment Processor Settings</CardTitle>
            <p className="text-sm text-muted-foreground">
              Configure your payment processor integration
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="provider">Payment Provider</Label>
                <Select 
                  value={processorSettings.provider} 
                  onValueChange={(value) => handleProcessorChange('provider', value)}
                >
                  <SelectTrigger id="provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stripe">Stripe</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="authorize-net">Authorize.Net</SelectItem>
                    <SelectItem value="clover">Clover</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="environment">Environment</Label>
                <Select 
                  value={processorSettings.environment} 
                  onValueChange={(value: 'sandbox' | 'production') => handleProcessorChange('environment', value)}
                >
                  <SelectTrigger id="environment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">Sandbox (Testing)</SelectItem>
                    <SelectItem value="production">Production (Live)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key</Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="sk_test_..."
                  value={processorSettings.apiKey}
                  onChange={(e) => handleProcessorChange('apiKey', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Your secret API key from your payment processor dashboard
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="merchant-id">Merchant ID</Label>
                <Input
                  id="merchant-id"
                  placeholder="acct_..."
                  value={processorSettings.merchantId}
                  onChange={(e) => handleProcessorChange('merchantId', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Your unique merchant identifier
                </p>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-muted/30 border border-border rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <Shield className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="text-xs text-muted-foreground leading-relaxed">
                  <p className="font-medium mb-1">Security Notice</p>
                  <p>
                    All payment information is encrypted and stored securely. 
                    Never share your API keys with unauthorized personnel.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-border bg-card p-6">
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSaveSettings}
            disabled={!hasUnsavedChanges}
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}