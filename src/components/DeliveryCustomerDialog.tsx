import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { User, Phone, Clock, MessageSquare, Truck, MapPin } from 'lucide-react';

interface DeliveryCustomer {
  name: string;
  phone: string;
  address: string;
  notes?: string;
  estimatedDeliveryTime?: string;
}

interface DeliveryCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerInfoSubmit: (customer: DeliveryCustomer) => void;
}

export function DeliveryCustomerDialog({ 
  open, 
  onOpenChange, 
  onCustomerInfoSubmit 
}: DeliveryCustomerDialogProps) {
  const [customerInfo, setCustomerInfo] = useState<DeliveryCustomer>({
    name: '',
    phone: '',
    address: '',
    notes: '',
    estimatedDeliveryTime: ''
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    // Address is required for delivery
    if (!customerInfo.address.trim()) {
      newErrors.address = 'Delivery address is required';
    }

    // Only validate phone format if phone number is provided
    if (customerInfo.phone.trim() && !/^\d{3}-?\d{3}-?\d{4}$/.test(customerInfo.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast('Please correct the errors before proceeding');
      return;
    }

    // Generate estimated delivery time if not provided (30-45 minutes for delivery)
    const now = new Date();
    const estimatedTime = customerInfo.estimatedDeliveryTime || 
      new Date(now.getTime() + 35 * 60000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    const finalCustomerInfo = {
      ...customerInfo,
      estimatedDeliveryTime: estimatedTime
    };

    onCustomerInfoSubmit(finalCustomerInfo);
    
    // Reset form
    setCustomerInfo({
      name: '',
      phone: '',
      address: '',
      notes: '',
      estimatedDeliveryTime: ''
    });
    setErrors({});
    
    toast(`Delivery order started${finalCustomerInfo.name ? ` for ${finalCustomerInfo.name}` : ''}`);
  };

  const formatPhoneNumber = (value: string) => {
    const phoneNumber = value.replace(/[^\d]/g, '');
    const phoneNumberLength = phoneNumber.length;

    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
    }
    return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedPhone = formatPhoneNumber(e.target.value);
    setCustomerInfo({ ...customerInfo, phone: formattedPhone });
    
    // Clear phone error when user starts typing
    if (errors.phone) {
      setErrors({ ...errors, phone: '' });
    }
  };

  const generateEstimatedTime = () => {
    const now = new Date();
    const estimated = new Date(now.getTime() + 35 * 60000); // 35 minutes from now for delivery
    const timeString = estimated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    setCustomerInfo({ ...customerInfo, estimatedDeliveryTime: timeString });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck size={20} />
            Delivery Order Information
          </DialogTitle>
          <DialogDescription>
            Enter customer information to start a new delivery order
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-4">
            {/* Customer Name */}
            <div className="space-y-2">
              <Label htmlFor="customerName" className="flex items-center gap-2">
                <User size={16} />
                Customer Name
              </Label>
              <Input
                id="customerName"
                placeholder="Enter customer name"
                value={customerInfo.name}
                onChange={(e) => {
                  setCustomerInfo({ ...customerInfo, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="customerPhone" className="flex items-center gap-2">
                <Phone size={16} />
                Phone Number
              </Label>
              <Input
                id="customerPhone"
                placeholder="123-456-7890"
                value={customerInfo.phone}
                onChange={handlePhoneChange}
                maxLength={12}
                className={errors.phone ? 'border-destructive' : ''}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone}</p>
              )}
            </div>

            {/* Delivery Address - Required */}
            <div className="space-y-2">
              <Label htmlFor="deliveryAddress" className="flex items-center gap-2">
                <MapPin size={16} />
                Delivery Address *
              </Label>
              <Textarea
                id="deliveryAddress"
                placeholder="Enter full delivery address including street, city, zip code"
                value={customerInfo.address}
                onChange={(e) => {
                  setCustomerInfo({ ...customerInfo, address: e.target.value });
                  if (errors.address) setErrors({ ...errors, address: '' });
                }}
                rows={3}
                className={errors.address ? 'border-destructive' : ''}
              />
              {errors.address && (
                <p className="text-sm text-destructive">{errors.address}</p>
              )}
            </div>

            <Separator />

            {/* Estimated Delivery Time */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock size={16} />
                Estimated Delivery Time
              </Label>
              <div className="flex gap-2">
                <Input
                  type="time"
                  value={customerInfo.estimatedDeliveryTime}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, estimatedDeliveryTime: e.target.value })}
                  className="flex-1"
                />
                <Button 
                  variant="outline" 
                  onClick={generateEstimatedTime}
                  className="whitespace-nowrap"
                >
                  +35 min
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Leave empty for automatic 35-minute estimate
              </p>
            </div>

            {/* Special Notes */}
            <div className="space-y-2">
              <Label htmlFor="customerNotes" className="flex items-center gap-2">
                <MessageSquare size={16} />
                Special Notes (Optional)
              </Label>
              <Textarea
                id="customerNotes"
                placeholder="Any special delivery instructions or notes..."
                value={customerInfo.notes}
                onChange={(e) => setCustomerInfo({ ...customerInfo, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <Separator />

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              className="flex-1"
            >
              Start Order
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}