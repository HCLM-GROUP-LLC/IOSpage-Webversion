import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  HardDrive, 
  Printer, 
  Scan, 
  DollarSign,
  CreditCard,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Zap,
  ArrowLeft,
  Wifi,
  Bluetooth,
  Usb,
  Save,
  AlertCircle
} from 'lucide-react';

interface PrinterDevice {
  id: string;
  name: string;
  model: string;
  status: 'connected' | 'disconnected';
  type: 'receipt' | 'kitchen' | 'bar';
}

interface ScannerDevice {
  id: string;
  name: string;
  status: 'connected' | 'disconnected';
}

interface CardReaderDevice {
  id: string;
  name: string;
  model: string;
  connectionType: 'usb' | 'bluetooth' | 'wifi';
  status: 'connected' | 'disconnected' | 'testing';
  ipAddress?: string;
  serialNumber?: string;
}

interface HardwareState {
  printers: PrinterDevice[];
  cashDrawerConnected: boolean;
  scanners: ScannerDevice[];
  cardReaders: CardReaderDevice[];
}

interface HardwareSetupContentProps {
  onPageChange?: (page: string) => void;
}

export function HardwareSetupContent({ onPageChange }: HardwareSetupContentProps) {
  const [hardware, setHardware] = useState<HardwareState>({
    printers: [
      { id: '1', name: 'Receipt Printer', model: 'Epson TM-T88V', status: 'connected', type: 'receipt' },
      { id: '2', name: 'Kitchen Printer', model: 'Star TSP143III', status: 'disconnected', type: 'kitchen' }
    ],
    cashDrawerConnected: true,
    scanners: [
      { id: '1', name: 'Barcode Scanner', status: 'connected' },
      { id: '2', name: 'USB Scanner', status: 'disconnected' }
    ],
    cardReaders: [
      { 
        id: '1', 
        name: 'Main Terminal', 
        model: 'Verifone P400', 
        connectionType: 'usb', 
        status: 'connected',
        serialNumber: 'VF400-001234'
      },
      { 
        id: '2', 
        name: 'Mobile Reader', 
        model: 'Square Terminal', 
        connectionType: 'wifi', 
        status: 'disconnected',
        ipAddress: '192.168.1.105',
        serialNumber: 'SQ-002456'
      }
    ]
  });

  const [hasChanges, setHasChanges] = useState(false);

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('dashboard');
    }
  };

  const handleCashDrawerToggle = (connected: boolean) => {
    setHardware(prev => ({
      ...prev,
      cashDrawerConnected: connected
    }));
    setHasChanges(true);
    toast(connected ? 'Cash drawer connected' : 'Cash drawer disconnected');
  };

  const handlePrinterStatusToggle = (printerId: string) => {
    setHardware(prev => ({
      ...prev,
      printers: prev.printers.map(printer => 
        printer.id === printerId 
          ? { ...printer, status: printer.status === 'connected' ? 'disconnected' : 'connected' }
          : printer
      )
    }));
    setHasChanges(true);
  };

  const handleScannerStatusToggle = (scannerId: string) => {
    setHardware(prev => ({
      ...prev,
      scanners: prev.scanners.map(scanner => 
        scanner.id === scannerId 
          ? { ...scanner, status: scanner.status === 'connected' ? 'disconnected' : 'connected' }
          : scanner
      )
    }));
    setHasChanges(true);
  };

  const handleCardReaderStatusToggle = (readerId: string) => {
    setHardware(prev => ({
      ...prev,
      cardReaders: prev.cardReaders.map(reader => 
        reader.id === readerId 
          ? { ...reader, status: reader.status === 'connected' ? 'disconnected' : 'connected' }
          : reader
      )
    }));
    setHasChanges(true);
  };

  const handleTestCardReader = async (readerId: string) => {
    const reader = hardware.cardReaders.find(r => r.id === readerId);
    if (reader?.status !== 'connected') {
      toast('Card reader is not connected', { description: 'Please connect the card reader first' });
      return;
    }

    // Set testing status
    setHardware(prev => ({
      ...prev,
      cardReaders: prev.cardReaders.map(r => 
        r.id === readerId ? { ...r, status: 'testing' } : r
      )
    }));

    toast('Testing card reader connection...', { description: 'Please wait while we test the device' });

    // Simulate test delay
    setTimeout(() => {
      setHardware(prev => ({
        ...prev,
        cardReaders: prev.cardReaders.map(r => 
          r.id === readerId ? { ...r, status: 'connected' } : r
        )
      }));
      toast('Card reader test successful!', { description: `${reader.name} is working properly` });
    }, 2000);
  };

  const handleTestPrint = (printerId: string) => {
    const printer = hardware.printers.find(p => p.id === printerId);
    if (printer?.status === 'connected') {
      toast(`Test print sent to ${printer.name}`);
    } else {
      toast('Printer is not connected', { description: 'Please connect the printer first' });
    }
  };

  const handleAddPrinter = () => {
    const newPrinter: PrinterDevice = {
      id: `printer-${Date.now()}`,
      name: 'New Printer',
      model: 'Select Model',
      status: 'disconnected',
      type: 'receipt'
    };
    setHardware(prev => ({
      ...prev,
      printers: [...prev.printers, newPrinter]
    }));
    setHasChanges(true);
  };

  const handleAddCardReader = () => {
    const newReader: CardReaderDevice = {
      id: `reader-${Date.now()}`,
      name: 'New Card Reader',
      model: 'Select Model',
      connectionType: 'usb',
      status: 'disconnected'
    };
    setHardware(prev => ({
      ...prev,
      cardReaders: [...prev.cardReaders, newReader]
    }));
    setHasChanges(true);
  };

  const handleRemovePrinter = (printerId: string) => {
    setHardware(prev => ({
      ...prev,
      printers: prev.printers.filter(p => p.id !== printerId)
    }));
    setHasChanges(true);
    toast('Printer removed');
  };

  const handleRemoveCardReader = (readerId: string) => {
    setHardware(prev => ({
      ...prev,
      cardReaders: prev.cardReaders.filter(r => r.id !== readerId)
    }));
    setHasChanges(true);
    toast('Card reader removed');
  };

  const handleSaveSetup = () => {
    toast('Hardware setup saved successfully!');
    setHasChanges(false);
  };

  const handleCancel = () => {
    // Reset to previous state (this would normally come from saved settings)
    setHasChanges(false);
    toast('Changes cancelled');
  };

  const StatusIndicator = ({ status }: { status: 'connected' | 'disconnected' | 'testing' }) => {
    const getStatusConfig = () => {
      switch (status) {
        case 'connected':
          return { variant: 'default' as const, icon: CheckCircle, text: 'Connected' };
        case 'testing':
          return { variant: 'secondary' as const, icon: AlertCircle, text: 'Testing...' };
        case 'disconnected':
        default:
          return { variant: 'destructive' as const, icon: XCircle, text: 'Disconnected' };
      }
    };

    const config = getStatusConfig();
    const IconComponent = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <IconComponent className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const getConnectionIcon = (type: 'usb' | 'bluetooth' | 'wifi') => {
    switch (type) {
      case 'usb': return Usb;
      case 'bluetooth': return Bluetooth;
      case 'wifi': return Wifi;
      default: return Usb;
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
              <HardDrive className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Hardware Setup</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure and manage connected hardware devices
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                onClick={handleCancel}
                disabled={!hasChanges}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveSetup}
                disabled={!hasChanges}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save Setup
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Card Reader Setup Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Card Reader Setup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Configure payment terminals and card readers
                  </p>
                  <Button variant="outline" size="sm" onClick={handleAddCardReader}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Card Reader
                  </Button>
                </div>

                <div className="space-y-4">
                  {hardware.cardReaders.map((reader) => {
                    const ConnectionIcon = getConnectionIcon(reader.connectionType);
                    return (
                      <div key={reader.id} className="border border-border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <h4 className="font-medium">{reader.name}</h4>
                            <StatusIndicator status={reader.status} />
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveCardReader(reader.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="space-y-2">
                            <Label className="text-sm">Device Name</Label>
                            <Input 
                              defaultValue={reader.name}
                              placeholder="Enter device name"
                              className="h-9"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm">Card Reader Model</Label>
                            <Select defaultValue={reader.model}>
                              <SelectTrigger className="h-9">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Verifone P400">Verifone P400</SelectItem>
                                <SelectItem value="Square Terminal">Square Terminal</SelectItem>
                                <SelectItem value="Clover Flex">Clover Flex</SelectItem>
                                <SelectItem value="PAX A920">PAX A920</SelectItem>
                                <SelectItem value="Ingenico Move/5000">Ingenico Move/5000</SelectItem>
                                <SelectItem value="SumUp Air">SumUp Air</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm">Connection Type</Label>
                            <Select 
                              defaultValue={reader.connectionType}
                              onValueChange={(value) => {
                                setHardware(prev => ({
                                  ...prev,
                                  cardReaders: prev.cardReaders.map(r => 
                                    r.id === reader.id ? { ...r, connectionType: value as any } : r
                                  )
                                }));
                                setHasChanges(true);
                              }}
                            >
                              <SelectTrigger className="h-9">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="usb">
                                  <div className="flex items-center gap-2">
                                    <Usb className="h-4 w-4" />
                                    USB
                                  </div>
                                </SelectItem>
                                <SelectItem value="bluetooth">
                                  <div className="flex items-center gap-2">
                                    <Bluetooth className="h-4 w-4" />
                                    Bluetooth
                                  </div>
                                </SelectItem>
                                <SelectItem value="wifi">
                                  <div className="flex items-center gap-2">
                                    <Wifi className="h-4 w-4" />
                                    Wi-Fi
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm">Serial Number</Label>
                            <Input 
                              defaultValue={reader.serialNumber}
                              placeholder="Enter serial number"
                              className="h-9"
                            />
                          </div>
                        </div>

                        {reader.connectionType === 'wifi' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-2">
                              <Label className="text-sm">IP Address</Label>
                              <Input 
                                defaultValue={reader.ipAddress}
                                placeholder="192.168.1.100"
                                className="h-9"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm">Port</Label>
                              <Input 
                                defaultValue="9100"
                                placeholder="9100"
                                className="h-9"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestCardReader(reader.id)}
                            disabled={reader.status === 'disconnected' || reader.status === 'testing'}
                            className="gap-2"
                          >
                            <Zap className="h-4 w-4" />
                            {reader.status === 'testing' ? 'Testing...' : 'Test Connection'}
                          </Button>
                          <Button
                            variant={reader.status === 'connected' ? 'destructive' : 'default'}
                            size="sm"
                            onClick={() => handleCardReaderStatusToggle(reader.id)}
                            disabled={reader.status === 'testing'}
                            className="gap-2"
                          >
                            <ConnectionIcon className="h-4 w-4" />
                            {reader.status === 'connected' ? 'Disconnect' : 'Connect'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            
            {/* Printer Setup Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Printer className="h-5 w-5" />
                  Printer Setup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Configure receipt, kitchen, and bar printers
                  </p>
                  <Button variant="outline" size="sm" onClick={handleAddPrinter}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Printer
                  </Button>
                </div>

                <div className="space-y-4">
                  {hardware.printers.map((printer) => (
                    <div key={printer.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{printer.name}</h4>
                          <StatusIndicator status={printer.status} />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePrinter(printer.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Printer Model</Label>
                          <Select defaultValue={printer.model}>
                            <SelectTrigger className="h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Epson TM-T88V">Epson TM-T88V</SelectItem>
                              <SelectItem value="Star TSP143III">Star TSP143III</SelectItem>
                              <SelectItem value="Zebra ZD420">Zebra ZD420</SelectItem>
                              <SelectItem value="HP LaserJet">HP LaserJet</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm">Printer Type</Label>
                          <Select defaultValue={printer.type}>
                            <SelectTrigger className="h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="receipt">Receipt</SelectItem>
                              <SelectItem value="kitchen">Kitchen</SelectItem>
                              <SelectItem value="bar">Bar</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex items-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestPrint(printer.id)}
                            disabled={printer.status === 'disconnected'}
                          >
                            Test Print
                          </Button>
                          <Button
                            variant={printer.status === 'connected' ? 'destructive' : 'default'}
                            size="sm"
                            onClick={() => handlePrinterStatusToggle(printer.id)}
                          >
                            {printer.status === 'connected' ? 'Disconnect' : 'Connect'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cash Drawer Setup Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cash Drawer Setup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Configure cash drawer connection and settings
                </p>

                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <h4 className="font-medium">Main Cash Drawer</h4>
                        <p className="text-sm text-muted-foreground">Connected via receipt printer</p>
                      </div>
                      <StatusIndicator status={hardware.cashDrawerConnected ? 'connected' : 'disconnected'} />
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={hardware.cashDrawerConnected}
                        onCheckedChange={handleCashDrawerToggle}
                      />
                      <Label className="text-sm">
                        {hardware.cashDrawerConnected ? 'Connected' : 'Disconnected'}
                      </Label>
                    </div>
                  </div>

                  {hardware.cashDrawerConnected && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <Button variant="outline" size="sm">
                        <Zap className="h-4 w-4 mr-2" />
                        Test Cash Drawer
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Scanner Setup Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scan className="h-5 w-5" />
                  Scanner Setup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Configure barcode and QR code scanners
                </p>

                <div className="space-y-4">
                  {hardware.scanners.map((scanner) => (
                    <div key={scanner.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div>
                            <h4 className="font-medium">{scanner.name}</h4>
                            <p className="text-sm text-muted-foreground">USB Connected</p>
                          </div>
                          <StatusIndicator status={scanner.status} />
                        </div>

                        <Button
                          variant={scanner.status === 'connected' ? 'destructive' : 'default'}
                          size="sm"
                          onClick={() => handleScannerStatusToggle(scanner.id)}
                        >
                          {scanner.status === 'connected' ? 'Disconnect' : 'Connect'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-2">No additional scanners detected</p>
                  <Button variant="outline" size="sm">
                    Scan for Devices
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