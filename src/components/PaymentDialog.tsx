import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { 
  CreditCard, 
  DollarSign, 
  Split,
  CheckCircle,
  AlertCircle,
  Printer,
  Receipt,
  Clock,
  ArrowLeft,
  Users,
  Utensils,
  Plus,
  Minus,
  Trash2,
  GripVertical,
  User,
  Edit3
} from 'lucide-react';

// Enhanced Order interface for payment processing
export interface PaymentOrder {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: {
    name: string;
    phone: string;
  };
  customerType: 'dine-in' | 'to-go' | 'delivery';
  status: 'preparing' | 'ready' | 'delivered' | 'cancelled';
  items: Array<{
    id: string;
    menuItem: { name: string; price: number };
    quantity: number;
    customizations?: any;
    notes?: string;
  }>;
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
  deliveryFee?: number;
  paymentStatus: 'unpaid' | 'authorized' | 'pending-tip' | 'paid' | 'refunded';
  paymentMethod?: 'card' | 'cash' | 'split';
  authorizationAmount?: number;
  staffId: string;
  staffName: string;
  createdAt: string;
  orderNotes?: string;
  isParentOrder?: boolean;
  parentOrderId?: string;
  splitIndex?: number;
  splitTotal?: number;
}

interface SplitCheck {
  id: string;
  name: string;
  items: Array<{
    id: string;
    menuItem: { name: string; price: number };
    quantity: number;
    assignedQuantity: number;
    customizations?: any;
    notes?: string;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod?: 'card' | 'cash';
  paymentStatus: 'unpaid' | 'paid';
}

interface UnassignedItem {
  id: string;
  menuItem: { name: string; price: number };
  quantity: number;
  remainingQuantity: number;
  customizations?: any;
  notes?: string;
}

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: PaymentOrder | null;
  onPaymentComplete: (orderId: string, paymentData: PaymentData) => void;
  onSplitOrdersCreate: (originalOrderId: string, splitOrders: Omit<PaymentOrder, 'id' | 'orderNumber' | 'createdAt'>[]) => void;
  currentStaff: { id: string; name: string; role: string };
}

interface PaymentData {
  method: 'card' | 'cash' | 'split';
  cardAmount?: number;
  cashAmount?: number;
  authorizationAmount?: number;
  tipAmount?: number;
  totalAmount: number;
  receiptPrinted: boolean;
  timestamp: string;
}

export function PaymentDialog({ 
  open, 
  onOpenChange, 
  order, 
  onPaymentComplete,
  onSplitOrdersCreate,
  currentStaff 
}: PaymentDialogProps) {
  const [paymentStep, setPaymentStep] = useState<'method' | 'split-config' | 'card-auth' | 'cash-entry' | 'confirmation'>('method');
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'cash' | 'split' | null>(null);
  const [splitType, setSplitType] = useState<'even' | 'dish' | null>(null);
  const [cashAmount, setCashAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [authorizationComplete, setAuthorizationComplete] = useState(false);

  // Split configuration state
  const [numberOfPeople, setNumberOfPeople] = useState(2);
  const [splitChecks, setSplitChecks] = useState<SplitCheck[]>([]);
  const [unassignedItems, setUnassignedItems] = useState<UnassignedItem[]>([]);
  const [evenSplitCustomNames, setEvenSplitCustomNames] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<{ itemId: string; quantity: number } | null>(null);
  const [editingCheckName, setEditingCheckName] = useState<string | null>(null);

  // Define functions before useEffect hooks that use them
  const initializeEvenSplit = useCallback(() => {
    if (!order) return;
    
    const perPersonAmount = order.total / numberOfPeople;
    const perPersonSubtotal = order.subtotal / numberOfPeople;
    const perPersonTax = order.tax / numberOfPeople;
    
    const checks: SplitCheck[] = [];
    const customNames = [];
    
    for (let i = 0; i < numberOfPeople; i++) {
      const checkName = `Check ${i + 1}`;
      customNames.push(checkName);
      
      checks.push({
        id: `check-${i + 1}`,
        name: checkName,
        items: order.items.map(item => ({
          ...item,
          assignedQuantity: item.quantity / numberOfPeople
        })),
        subtotal: perPersonSubtotal,
        tax: perPersonTax,
        total: perPersonAmount,
        paymentStatus: 'unpaid'
      });
    }
    
    setSplitChecks(checks);
    setEvenSplitCustomNames(customNames);
    setUnassignedItems([]);
  }, [order, numberOfPeople]);

  const initializeDishSplit = useCallback(() => {
    if (!order) return;
    
    // Initialize with 2 empty checks
    const checks: SplitCheck[] = [
      {
        id: 'check-1',
        name: 'Check 1',
        items: [],
        subtotal: 0,
        tax: 0,
        total: 0,
        paymentStatus: 'unpaid'
      },
      {
        id: 'check-2',
        name: 'Check 2',
        items: [],
        subtotal: 0,
        tax: 0,
        total: 0,
        paymentStatus: 'unpaid'
      }
    ];
    
    // All items start as unassigned
    const unassigned: UnassignedItem[] = order.items.map(item => ({
      ...item,
      remainingQuantity: item.quantity
    }));
    
    setSplitChecks(checks);
    setUnassignedItems(unassigned);
  }, [order]);

  // Always call useEffect hooks at the top level
  useEffect(() => {
    if (open && order) {
      // Reset state when dialog opens
      setPaymentStep('method');
      setSelectedMethod(null);
      setSplitType(null);
      setCashAmount('');
      setProcessing(false);
      setAuthorizationComplete(false);
      setNumberOfPeople(2);
      setSplitChecks([]);
      setUnassignedItems([]);
      setEvenSplitCustomNames([]);
      setDraggedItem(null);
      setEditingCheckName(null);
    }
  }, [open, order]);

  // Update the even split whenever numberOfPeople changes
  useEffect(() => {
    if (splitType === 'even' && numberOfPeople > 0 && order) {
      initializeEvenSplit();
    }
  }, [numberOfPeople, splitType, order, initializeEvenSplit]);

  if (!order) return null;

  const handleMethodSelection = (method: 'card' | 'cash' | 'split') => {
    setSelectedMethod(method);
    
    switch (method) {
      case 'card':
        setPaymentStep('card-auth');
        break;
      case 'cash':
        setPaymentStep('cash-entry');
        break;
      case 'split':
        setPaymentStep('split-config');
        break;
    }
  };

  const handleSplitTypeSelection = (type: 'even' | 'dish') => {
    setSplitType(type);
    
    if (type === 'even') {
      initializeEvenSplit();
    } else {
      initializeDishSplit();
    }
  };

  const updateEvenSplitNames = (index: number, name: string) => {
    const newNames = [...evenSplitCustomNames];
    newNames[index] = name;
    setEvenSplitCustomNames(newNames);
    
    const newChecks = [...splitChecks];
    newChecks[index].name = name;
    setSplitChecks(newChecks);
  };

  const updateNumberOfPeople = (count: number) => {
    setNumberOfPeople(count);
  };

  const addNewCheck = () => {
    const newCheck: SplitCheck = {
      id: `check-${splitChecks.length + 1}`,
      name: `Check ${splitChecks.length + 1}`,
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      paymentStatus: 'unpaid'
    };
    setSplitChecks([...splitChecks, newCheck]);
  };

  const removeCheck = (checkId: string) => {
    if (splitChecks.length <= 2) return; // Minimum 2 checks
    
    const checkToRemove = splitChecks.find(c => c.id === checkId);
    if (checkToRemove) {
      // Return items back to unassigned
      const itemsToReturn = checkToRemove.items.map(item => ({
        id: item.id,
        menuItem: item.menuItem,
        quantity: item.quantity,
        remainingQuantity: item.assignedQuantity,
        customizations: item.customizations,
        notes: item.notes
      }));
      
      setUnassignedItems(prev => {
        const updated = [...prev];
        itemsToReturn.forEach(returnItem => {
          const existingIndex = updated.findIndex(item => item.id === returnItem.id);
          if (existingIndex >= 0) {
            updated[existingIndex].remainingQuantity += returnItem.remainingQuantity;
          } else {
            updated.push(returnItem);
          }
        });
        return updated;
      });
      
      const newChecks = splitChecks.filter(c => c.id !== checkId);
      setSplitChecks(newChecks);
    }
  };

  const updateCheckName = (checkId: string, newName: string) => {
    setSplitChecks(prev => prev.map(check => 
      check.id === checkId ? { ...check, name: newName } : check
    ));
    setEditingCheckName(null);
  };

  const handleDragStart = (itemId: string, quantity: number) => {
    setDraggedItem({ itemId, quantity });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetCheckId: string) => {
    e.preventDefault();
    if (!draggedItem) return;

    const { itemId, quantity } = draggedItem;
    
    // Find the unassigned item
    const unassignedItem = unassignedItems.find(item => item.id === itemId);
    if (!unassignedItem || unassignedItem.remainingQuantity < quantity) return;

    // Add item to target check
    setSplitChecks(prev => prev.map(check => {
      if (check.id === targetCheckId) {
        const existingItemIndex = check.items.findIndex(item => item.id === itemId);
        let updatedItems;
        
        if (existingItemIndex >= 0) {
          // Add to existing item
          updatedItems = check.items.map((item, index) => 
            index === existingItemIndex 
              ? { ...item, assignedQuantity: item.assignedQuantity + quantity }
              : item
          );
        } else {
          // Add new item
          updatedItems = [...check.items, {
            ...unassignedItem,
            assignedQuantity: quantity
          }];
        }
        
        // Recalculate totals
        const newSubtotal = updatedItems.reduce((sum, item) => 
          sum + (item.menuItem.price * item.assignedQuantity), 0);
        const newTax = (newSubtotal / order.subtotal) * order.tax;
        const newTotal = newSubtotal + newTax;

        return {
          ...check,
          items: updatedItems,
          subtotal: newSubtotal,
          tax: newTax,
          total: newTotal
        };
      }
      return check;
    }));

    // Remove from unassigned
    setUnassignedItems(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, remainingQuantity: item.remainingQuantity - quantity }
        : item
    ).filter(item => item.remainingQuantity > 0));

    setDraggedItem(null);
  };

  const moveItemBackToUnassigned = (checkId: string, itemId: string, quantity: number) => {
    // Remove from check
    setSplitChecks(prev => prev.map(check => {
      if (check.id === checkId) {
        const updatedItems = check.items.map(item => 
          item.id === itemId 
            ? { ...item, assignedQuantity: item.assignedQuantity - quantity }
            : item
        ).filter(item => item.assignedQuantity > 0);
        
        // Recalculate totals
        const newSubtotal = updatedItems.reduce((sum, item) => 
          sum + (item.menuItem.price * item.assignedQuantity), 0);
        const newTax = (newSubtotal / order.subtotal) * order.tax;
        const newTotal = newSubtotal + newTax;

        return {
          ...check,
          items: updatedItems,
          subtotal: newSubtotal,
          tax: newTax,
          total: newTotal
        };
      }
      return check;
    }));

    // Add back to unassigned
    const originalItem = order.items.find(item => item.id === itemId);
    if (originalItem) {
      setUnassignedItems(prev => {
        const existingIndex = prev.findIndex(item => item.id === itemId);
        if (existingIndex >= 0) {
          return prev.map((item, index) => 
            index === existingIndex 
              ? { ...item, remainingQuantity: item.remainingQuantity + quantity }
              : item
          );
        } else {
          return [...prev, {
            ...originalItem,
            remainingQuantity: quantity
          }];
        }
      });
    }
  };

  const canProceedWithSplit = () => {
    if (splitType === 'even') {
      return splitChecks.length > 0;
    } else {
      // For dish split, ensure all items are assigned
      return unassignedItems.every(item => item.remainingQuantity === 0);
    }
  };

  const handleCreateSplitOrders = () => {
    if (!onSplitOrdersCreate) {
      toast('Split orders function not available. Please contact support.');
      return;
    }

    if (!canProceedWithSplit()) {
      toast('Please complete the split configuration before proceeding.');
      return;
    }

    if (splitChecks.length === 0) {
      toast('No split orders configured. Please set up the split first.');
      return;
    }

    try {
      const splitOrdersData: Omit<PaymentOrder, 'id' | 'orderNumber' | 'createdAt'>[] = splitChecks
        .filter(check => check.items.length > 0) // Only include checks with items
        .map((check, index) => ({
          tableNumber: order.tableNumber,
          customer: order.customer,
          customerType: order.customerType,
          status: order.status,
          items: check.items.map(item => ({
            id: `${item.id}-split-${index}`,
            menuItem: item.menuItem,
            quantity: item.assignedQuantity,
            customizations: item.customizations,
            notes: item.notes
          })),
          subtotal: check.subtotal,
          tax: check.tax,
          tip: 0,
          discount: 0,
          total: check.total,
          deliveryFee: 0,
          paymentStatus: 'unpaid' as const,
          staffId: order.staffId,
          staffName: order.staffName,
          orderNotes: `${check.name} from ${order.orderNumber}`,
          parentOrderId: order.id,
          splitIndex: index + 1,
          splitTotal: splitChecks.filter(c => c.items.length > 0).length
        }));

      onSplitOrdersCreate(order.id, splitOrdersData);
      onOpenChange(false);
      toast(`Order split into ${splitOrdersData.length} separate checks. Each can now be paid individually.`);
    } catch (error) {
      console.error('Error creating split orders:', error);
      toast('Failed to create split orders. Please try again.');
    }
  };

  const handleCardAuthorization = async () => {
    setProcessing(true);
    
    const authAmount = order.subtotal + order.tax - order.discount;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setAuthorizationComplete(true);
      setProcessing(false);
      toast('Card authorized successfully! Print receipts for customer signature.');
      setTimeout(() => {
        setPaymentStep('confirmation');
      }, 1000);
    } catch (error) {
      setProcessing(false);
      toast('Authorization failed. Please try again or use a different payment method.');
    }
  };

  const handleCashPayment = () => {
    const cash = parseFloat(cashAmount);
    const change = cash - order.total;
    
    if (cash < order.total) {
      toast('Cash amount must be at least the order total.');
      return;
    }
    
    setPaymentStep('confirmation');
  };

  const handlePaymentConfirmation = () => {
    const paymentData: PaymentData = {
      method: selectedMethod!,
      authorizationAmount: selectedMethod === 'card' ? order.subtotal + order.tax - order.discount : undefined,
      cardAmount: selectedMethod === 'card' ? order.total : undefined,
      cashAmount: selectedMethod === 'cash' ? parseFloat(cashAmount) : undefined,
      totalAmount: order.total,
      receiptPrinted: true,
      timestamp: new Date().toISOString()
    };

    onPaymentComplete(order.id, paymentData);
    onOpenChange(false);
    
    const successMessage = selectedMethod === 'card' 
      ? 'Payment authorized! Awaiting tip entry.' 
      : 'Payment completed successfully!';
    
    toast(successMessage);
  };

  const handleBack = () => {
    switch (paymentStep) {
      case 'split-config':
        setPaymentStep('method');
        setSelectedMethod(null);
        setSplitType(null);
        break;
      case 'card-auth':
      case 'cash-entry':
        setPaymentStep('method');
        setSelectedMethod(null);
        break;
      case 'confirmation':
        if (selectedMethod === 'card') {
          setPaymentStep('card-auth');
        } else if (selectedMethod === 'cash') {
          setPaymentStep('cash-entry');
        } else {
          setPaymentStep('split-config');
        }
        break;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <CreditCard size={24} />
            Process Payment - {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            {order.customerType === 'dine-in' && order.tableNumber && `Table ${order.tableNumber} • `}
            {order.customerType === 'to-go' && order.customer?.name && `${order.customer.name} • `}
            Total: ${order.total.toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Method Selection */}
          {paymentStep === 'method' && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl mb-2">Select Payment Method</h3>
                <p className="text-muted-foreground">Choose how the customer wants to pay</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card 
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleMethodSelection('card')}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4 p-4 bg-primary/10 rounded-full w-fit">
                      <CreditCard size={32} className="text-primary" />
                    </div>
                    <CardTitle>Credit/Debit Card</CardTitle>
                    <CardDescription>
                      Authorize now, add tip later
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Pre-authorization: ${(order.subtotal + order.tax - order.discount).toFixed(2)}</p>
                      <p>• Print receipts for signature</p>
                      <p>• Enter tip amount later</p>
                    </div>
                  </CardContent>
                </Card>

                <Card 
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleMethodSelection('cash')}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4 p-4 bg-green-100 rounded-full w-fit">
                      <DollarSign size={32} className="text-green-600" />
                    </div>
                    <CardTitle>Cash</CardTitle>
                    <CardDescription>
                      Cash payment with change
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Enter amount received</p>
                      <p>• Calculate change</p>
                      <p>• Immediate completion</p>
                    </div>
                  </CardContent>
                </Card>

                <Card 
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleMethodSelection('split')}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4 p-4 bg-blue-100 rounded-full w-fit">
                      <Split size={32} className="text-blue-600" />
                    </div>
                    <CardTitle>Split Payment</CardTitle>
                    <CardDescription>
                      Divide order between multiple people
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Even split by people</p>
                      <p>• Split by dish assignment</p>
                      <p>• Individual payment processing</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Split Configuration */}
          {paymentStep === 'split-config' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h3 className="text-xl">Configure Split Payment</h3>
                  <p className="text-muted-foreground">Choose how to divide this order</p>
                </div>
              </div>

              {!splitType && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card 
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => handleSplitTypeSelection('even')}
                  >
                    <CardHeader className="text-center pb-4">
                      <div className="mx-auto mb-4 p-4 bg-green-100 rounded-full w-fit">
                        <Users size={32} className="text-green-600" />
                      </div>
                      <CardTitle>Even Split</CardTitle>
                      <CardDescription>
                        Divide total evenly between people
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p>• Choose number of people</p>
                        <p>• Equal amounts for everyone</p>
                        <p>• Simple and fair division</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => handleSplitTypeSelection('dish')}
                  >
                    <CardHeader className="text-center pb-4">
                      <div className="mx-auto mb-4 p-4 bg-orange-100 rounded-full w-fit">
                        <Utensils size={32} className="text-orange-600" />
                      </div>
                      <CardTitle>Dish Split</CardTitle>
                      <CardDescription>
                        Drag items to different checks
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p>• Drag and drop items</p>
                        <p>• Pay only for your items</p>
                        <p>• Perfect for shared meals</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {splitType === 'even' && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users size={20} />
                        Even Split Configuration
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Label>Number of People:</Label>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateNumberOfPeople(Math.max(2, numberOfPeople - 1))}
                          >
                            <Minus size={16} />
                          </Button>
                          <span className="px-4 py-2 border rounded text-center min-w-12">{numberOfPeople}</span>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateNumberOfPeople(Math.min(10, numberOfPeople + 1))}
                          >
                            <Plus size={16} />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label>Customize Names (Optional):</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {evenSplitCustomNames.map((name, index) => (
                            <Input
                              key={`even-split-name-${index}`}
                              value={name}
                              onChange={(e) => updateEvenSplitNames(index, e.target.value)}
                              placeholder={`Check ${index + 1}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="p-4 bg-muted rounded-lg">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">Amount per person:</p>
                          <p className="text-2xl font-semibold">${(order.total / numberOfPeople).toFixed(2)}</p>
                        </div>
                      </div>

                      <Button 
                        onClick={handleCreateSplitOrders} 
                        className="w-full" 
                        size="lg"
                        disabled={!canProceedWithSplit()}
                      >
                        Create {numberOfPeople} Split Orders
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {splitType === 'dish' && (
                <div className="space-y-6">
                  {/* Header with Add Check button */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-semibold flex items-center gap-2">
                        <Utensils size={20} />
                        Dish Split Configuration
                      </h4>
                      <p className="text-sm text-muted-foreground">Drag items from the list below to different checks</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={addNewCheck}>
                      <Plus size={16} className="mr-1" />
                      Add Check
                    </Button>
                  </div>

                  {/* Checks Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    {splitChecks.map((check) => (
                      <Card 
                        key={check.id}
                        className="min-h-64 border-2 border-dashed border-border hover:border-primary/50 transition-colors"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, check.id)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <User size={16} className="text-primary" />
                              {editingCheckName === check.id ? (
                                <Input
                                  value={check.name}
                                  onChange={(e) => updateCheckName(check.id, e.target.value)}
                                  onBlur={() => setEditingCheckName(null)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') setEditingCheckName(null);
                                  }}
                                  className="text-base font-medium h-6 px-1 py-0"
                                  autoFocus
                                />
                              ) : (
                                <h5 
                                  className="font-medium cursor-pointer hover:text-primary flex items-center gap-1"
                                  onClick={() => setEditingCheckName(check.id)}
                                >
                                  {check.name}
                                  <Edit3 size={12} className="opacity-50" />
                                </h5>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                ${check.total.toFixed(2)}
                              </Badge>
                              {splitChecks.length > 2 && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => removeCheck(check.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 size={12} />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0 space-y-2">
                          {check.items.length === 0 ? (
                            <div className="flex items-center justify-center h-32 text-center">
                              <div>
                                <Utensils size={24} className="mx-auto mb-2 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">Drop items here</p>
                              </div>
                            </div>
                          ) : (
                            check.items.map((item) => (
                              <div 
                                key={`${check.id}-${item.id}`}
                                className="flex items-center justify-between p-2 bg-muted/50 rounded border"
                              >
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{item.menuItem.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {item.assignedQuantity}x ${item.menuItem.price.toFixed(2)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-xs font-medium">${(item.menuItem.price * item.assignedQuantity).toFixed(2)}</span>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => moveItemBackToUnassigned(check.id, item.id, 1)}
                                    className="h-5 w-5 p-0 hover:bg-destructive/20"
                                    disabled={item.assignedQuantity <= 0}
                                  >
                                    <Minus size={10} />
                                  </Button>
                                </div>
                              </div>
                            ))
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Unassigned Items */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        Unassigned Items
                        {unassignedItems.length > 0 && (
                          <Badge variant="outline" className="ml-2">
                            {unassignedItems.reduce((sum, item) => sum + item.remainingQuantity, 0)} items
                          </Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {unassignedItems.length === 0 ? (
                        <div className="text-center py-8">
                          <CheckCircle size={24} className="mx-auto mb-2 text-green-500" />
                          <p className="text-sm text-muted-foreground">All items have been assigned to checks</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {unassignedItems.map((item) => (
                            <div
                              key={item.id}
                              draggable
                              onDragStart={() => handleDragStart(item.id, Math.min(1, item.remainingQuantity))}
                              className="flex items-center justify-between p-3 border rounded-lg cursor-grab hover:bg-accent transition-colors"
                            >
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <GripVertical size={14} className="text-muted-foreground flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm truncate">{item.menuItem.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    ${item.menuItem.price.toFixed(2)} each
                                  </p>
                                </div>
                              </div>
                              <Badge variant="secondary" className="ml-2">
                                {item.remainingQuantity}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Create Split Orders Button */}
                  <div className="flex justify-center">
                    <Button 
                      onClick={handleCreateSplitOrders} 
                      size="lg"
                      disabled={!canProceedWithSplit()}
                      className="min-w-64"
                    >
                      {canProceedWithSplit() 
                        ? `Create ${splitChecks.filter(c => c.items.length > 0).length} Split Orders`
                        : 'Assign All Items to Proceed'
                      }
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Card Authorization */}
          {paymentStep === 'card-auth' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h3 className="text-xl">Card Authorization</h3>
                  <p className="text-muted-foreground">Process card payment for ${order.total.toFixed(2)}</p>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard size={20} />
                    Credit/Debit Card Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium">Authorization Amount</p>
                      <p className="text-sm text-muted-foreground">
                        Subtotal + Tax - Discounts (tip added later)
                      </p>
                    </div>
                    <p className="text-2xl font-semibold">
                      ${(order.subtotal + order.tax - order.discount).toFixed(2)}
                    </p>
                  </div>

                  {!authorizationComplete ? (
                    <Button 
                      onClick={handleCardAuthorization}
                      disabled={processing}
                      className="w-full"
                      size="lg"
                    >
                      {processing ? (
                        <>
                          <Clock className="mr-2 h-4 w-4 animate-spin" />
                          Processing Authorization...
                        </>
                      ) : (
                        <>
                          <CreditCard className="mr-2 h-4 w-4" />
                          Authorize Card Payment
                        </>
                      )}
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center p-4 bg-green-50 rounded-lg">
                        <CheckCircle className="mr-2 h-5 w-5 text-green-600" />
                        <span className="text-green-800 font-medium">Authorization Successful</span>
                      </div>
                      <Button 
                        onClick={() => setPaymentStep('confirmation')}
                        className="w-full"
                        size="lg"
                      >
                        Continue to Receipt
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Cash Entry */}
          {paymentStep === 'cash-entry' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h3 className="text-xl">Cash Payment</h3>
                  <p className="text-muted-foreground">Enter cash amount received</p>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign size={20} />
                    Cash Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium">Order Total</p>
                      <p className="text-sm text-muted-foreground">
                        Amount due from customer
                      </p>
                    </div>
                    <p className="text-2xl font-semibold">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="cash-amount">Cash Received</Label>
                    <Input
                      id="cash-amount"
                      type="number"
                      step="0.01"
                      value={cashAmount}
                      onChange={(e) => setCashAmount(e.target.value)}
                      placeholder="0.00"
                      className="text-lg"
                    />
                  </div>

                  {cashAmount && parseFloat(cashAmount) >= order.total && (
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-green-800">Change Due:</span>
                        <span className="text-xl font-semibold text-green-800">
                          ${(parseFloat(cashAmount) - order.total).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={handleCashPayment}
                    disabled={!cashAmount || parseFloat(cashAmount) < order.total}
                    className="w-full"
                    size="lg"
                  >
                    Process Cash Payment
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Confirmation */}
          {paymentStep === 'confirmation' && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle size={48} className="mx-auto mb-4 text-green-600" />
                <h3 className="text-xl mb-2">Payment Processing Complete</h3>
                <p className="text-muted-foreground">
                  {selectedMethod === 'card' 
                    ? 'Card authorized successfully. Print receipts and add tip later.'
                    : 'Cash payment completed successfully.'
                  }
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt size={20} />
                    Payment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span className="font-medium capitalize">{selectedMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount:</span>
                    <span className="font-medium">${order.total.toFixed(2)}</span>
                  </div>
                  {selectedMethod === 'cash' && cashAmount && (
                    <>
                      <div className="flex justify-between">
                        <span>Cash Received:</span>
                        <span className="font-medium">${parseFloat(cashAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Change:</span>
                        <span className="font-medium">${(parseFloat(cashAmount) - order.total).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-medium">Status:</span>
                    <span className="font-medium text-green-600">
                      {selectedMethod === 'card' ? 'Authorized' : 'Paid'}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setPaymentStep(selectedMethod === 'card' ? 'card-auth' : 'cash-entry')}
                  className="flex-1"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Receipt
                </Button>
                <Button 
                  onClick={handlePaymentConfirmation}
                  className="flex-1"
                >
                  Complete Payment
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}