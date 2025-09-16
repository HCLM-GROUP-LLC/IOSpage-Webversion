import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Card, CardContent } from './ui/card';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { menuItems } from '../data/menuData';
import { toast } from 'sonner@2.0.3';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  X, 
  ChefHat, 
  Receipt, 
  Clock,
  DollarSign,
  User,
  Phone,
  MessageSquare,
  Trash2
} from 'lucide-react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  category: string;
  preparationTime: number;
  customizations?: {
    extras: string[];
    removals: string[];
    notes: string;
  };
}

export interface ToGoCustomer {
  name: string;
  phone: string;
  notes?: string;
  estimatedPickupTime?: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
}

interface OrderCartDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  customer?: ToGoCustomer;
  orderType: 'dine-in' | 'to-go';
  tableNumber?: string;
  currentStaff?: StaffMember;
  onAddOrder?: (order: any) => string;
  onOrderComplete?: () => void;
}

export function OrderCartDialog({
  open,
  onOpenChange,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  customer,
  orderType,
  tableNumber,
  currentStaff,
  onAddOrder,
  onOrderComplete
}: OrderCartDialogProps) {
  const [orderNotes, setOrderNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.0825; // 8.25% tax rate
  const total = subtotal + tax;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedPrepTime = Math.max(...cartItems.map(item => item.preparationTime * item.quantity), 0);

  const handleSendToKitchen = async () => {
    if (cartItems.length === 0) {
      toast('Cart is empty');
      return;
    }

    if (!currentStaff || !onAddOrder) {
      toast('Unable to process order - missing staff information');
      return;
    }

    setIsProcessing(true);

    // Convert cart items to order items format
    const orderItems = cartItems.map(cartItem => {
      // Find the full menu item data
      const fullMenuItem = menuItems.find(item => item.id === cartItem.id);
      
      return {
        id: cartItem.id,
        menuItem: fullMenuItem || {
          id: cartItem.id,
          name: cartItem.name,
          nameEn: cartItem.name,
          price: cartItem.price,
          category: cartItem.category,
          description: '',
          allergens: [],
          isAvailable: true,
          preparationTime: cartItem.preparationTime,
          ingredients: [],
          tags: []
        },
        quantity: cartItem.quantity,
        customizations: cartItem.customizations,
        notes: cartItem.specialInstructions
      };
    });

    // Create the order
    const newOrder = {
      tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
      customer: orderType === 'to-go' ? customer : undefined,
      customerType: orderType,
      status: 'preparing' as const,
      items: orderItems,
      subtotal: subtotal,
      tax: tax,
      tip: 0,
      discount: 0,
      total: total,
      paymentStatus: 'unpaid' as const,
      staffId: currentStaff.id,
      staffName: currentStaff.name,
      orderNotes: orderNotes
    };

    // Simulate sending to kitchen
    setTimeout(() => {
      const orderNumber = onAddOrder(newOrder);
      toast(`Order ${orderNumber} sent to kitchen successfully!`);
      setIsProcessing(false);
      
      // Clear cart and close modal
      onClearCart();
      onOpenChange(false);
      
      // Only call completion callback for to-go orders
      // For dine-in orders, we want to stay in the ordering interface
      if (onOrderComplete && orderType === 'to-go') {
        onOrderComplete();
      }
    }, 1500);
  };

  const handlePrintReceipt = () => {
    if (cartItems.length === 0) {
      toast('Cart is empty');
      return;
    }

    // Generate receipt data
    const receiptData = {
      orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleString(),
      orderType,
      customer,
      tableNumber,
      items: cartItems,
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      notes: orderNotes
    };

    // In a real app, this would connect to a receipt printer
    console.log('Receipt data:', receiptData);
    toast('Receipt printed successfully!');
    
    // You can implement actual receipt printing logic here
    window.print(); // This would print the current page - you'd want to format a receipt instead
  };

  const updateItemInstructions = (itemId: string, instructions: string) => {
    // This would need to be implemented in the parent component
    // For now, we'll just show a toast
    toast('Special instructions updated');
  };

  if (cartItems.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart size={20} />
              Order Cart
            </DialogTitle>
            <DialogDescription>
              Your cart is currently empty
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center py-8">
            <ShoppingCart size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add items from the menu to start building your order
            </p>
            <Button onClick={() => onOpenChange(false)}>
              Continue Shopping
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart size={20} />
            Order Cart ({totalItems} items)
          </DialogTitle>
          <DialogDescription>
            Review your order and send to kitchen when ready
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Customer Info (for To-Go orders) */}
          {orderType === 'to-go' && customer && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <User size={16} />
                  <span className="font-medium">Customer Information</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{customer.name}</span>
                    <Phone size={14} />
                    <span>{customer.phone}</span>
                  </div>
                  {customer.estimatedPickupTime && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock size={14} />
                      <span>Pickup: {customer.estimatedPickupTime}</span>
                    </div>
                  )}
                  {customer.notes && (
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MessageSquare size={14} className="mt-0.5" />
                      <span>{customer.notes}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Table Info (for Dine-In orders) */}
          {orderType === 'dine-in' && tableNumber && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Table {tableNumber}</span>
                  <Badge variant="outline">Dine-In</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cart Items */}
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {cartItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
                        
                        {/* Customizations */}
                        {item.customizations && (
                          <div className="mt-2 space-y-1">
                            {item.customizations.extras.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {item.customizations.extras.map((extra, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    +{extra}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {item.customizations.removals.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {item.customizations.removals.map((removal, index) => (
                                  <Badge key={index} variant="destructive" className="text-xs">
                                    {removal}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {item.customizations.notes && (
                              <p className="text-sm text-blue-600">
                                Note: {item.customizations.notes}
                              </p>
                            )}
                          </div>
                        )}
                        
                        {item.specialInstructions && (
                          <p className="text-sm text-blue-600 mt-1">
                            Note: {item.specialInstructions}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))}
                            className="h-8 w-8 p-0"
                          >
                            <Minus size={14} />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="h-8 w-8 p-0"
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                        
                        {/* Item Total */}
                        <div className="text-right min-w-[80px]">
                          <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        
                        {/* Remove Button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveItem(item.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          {/* Order Notes */}
          <div className="space-y-2">
            <Label>Order Notes (Optional)</Label>
            <Textarea
              placeholder="Special instructions for the kitchen..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              rows={2}
            />
          </div>

          {/* Order Summary */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (8.25%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium text-lg">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock size={14} />
                  <span>Estimated prep time: {estimatedPrepTime} minutes</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={onClearCart}
              className="flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear Cart
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handlePrintReceipt}
              className="flex items-center gap-2"
            >
              <Receipt size={16} />
              Print Receipt
            </Button>
            
            <Button 
              onClick={handleSendToKitchen}
              disabled={isProcessing}
              className="flex-1 flex items-center gap-2"
            >
              <ChefHat size={16} />
              {isProcessing ? 'Sending...' : 'Send to Kitchen'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}