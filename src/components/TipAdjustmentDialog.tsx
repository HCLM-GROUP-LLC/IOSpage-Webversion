import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  Calculator,
  Receipt,
  CreditCard,
  ArrowLeft
} from 'lucide-react';

interface TipAdjustmentOrder {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: {
    name: string;
    phone: string;
  };
  customerType: 'dine-in' | 'to-go';
  subtotal: number;
  tax: number;
  discount: number;
  authorizationAmount: number; // Amount initially authorized on card
  currentTip: number;
  staffId: string;
  staffName: string;
  createdAt: string;
  paymentTimestamp: string;
}

interface TipAdjustmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: TipAdjustmentOrder | null;
  onTipAdjustment: (orderId: string, tipData: TipData) => void;
  currentStaff: { id: string; name: string; role: string };
}

interface TipData {
  tipAmount: number;
  finalTotal: number;
  tipPercentage: number;
  adjustedBy: string;
  adjustmentTimestamp: string;
  receiptTotal?: number; // Total from customer receipt for validation
  discrepancyFlag?: boolean;
}

export function TipAdjustmentDialog({ 
  open, 
  onOpenChange, 
  order, 
  onTipAdjustment,
  currentStaff 
}: TipAdjustmentDialogProps) {
  const [tipAmount, setTipAmount] = useState('');
  const [receiptTotal, setReceiptTotal] = useState('');
  const [selectedTipPercentage, setSelectedTipPercentage] = useState<number | null>(null);
  const [showReceiptValidation, setShowReceiptValidation] = useState(false);
  const [validationStep, setValidationStep] = useState<'tip-entry' | 'validation' | 'confirmation'>('tip-entry');

  useEffect(() => {
    if (open && order) {
      // Reset state when dialog opens
      setTipAmount(order.currentTip.toFixed(2));
      setReceiptTotal('');
      setSelectedTipPercentage(null);
      setShowReceiptValidation(false);
      setValidationStep('tip-entry');
    }
  }, [open, order]);

  if (!order) return null;

  const baseAmount = order.subtotal - order.discount; // Base for tip calculation
  const tipValue = parseFloat(tipAmount) || 0;
  const finalTotal = order.authorizationAmount + tipValue;
  const tipPercentage = baseAmount > 0 ? (tipValue / baseAmount) * 100 : 0;
  const receiptTotalValue = parseFloat(receiptTotal) || 0;
  const hasDiscrepancy = receiptTotalValue > 0 && Math.abs(receiptTotalValue - finalTotal) > 0.01;

  const quickTipPercentages = [15, 18, 20, 22, 25];

  const handleQuickTipSelection = (percentage: number) => {
    const calculatedTip = (baseAmount * percentage) / 100;
    setTipAmount(calculatedTip.toFixed(2));
    setSelectedTipPercentage(percentage);
  };

  const handleTipEntry = () => {
    if (!tipAmount || tipValue < 0) {
      toast('Please enter a valid tip amount (can be 0)');
      return;
    }

    // Check if this requires manager validation based on tip amount or percentage
    if (tipPercentage > 30 || tipValue > baseAmount) {
      setShowReceiptValidation(true);
      setValidationStep('validation');
    } else {
      setValidationStep('confirmation');
    }
  };

  const handleReceiptValidation = () => {
    setValidationStep('confirmation');
  };

  const handleTipConfirmation = () => {
    const tipData: TipData = {
      tipAmount: tipValue,
      finalTotal: finalTotal,
      tipPercentage: tipPercentage,
      adjustedBy: currentStaff.name,
      adjustmentTimestamp: new Date().toISOString(),
      receiptTotal: receiptTotalValue > 0 ? receiptTotalValue : undefined,
      discrepancyFlag: hasDiscrepancy
    };

    onTipAdjustment(order.id, tipData);
    onOpenChange(false);
    
    const message = hasDiscrepancy 
      ? 'Tip adjusted with discrepancy flagged for review'
      : 'Tip adjustment completed successfully';
    
    toast(message);
  };

  const handleBack = () => {
    switch (validationStep) {
      case 'validation':
        setValidationStep('tip-entry');
        setShowReceiptValidation(false);
        break;
      case 'confirmation':
        if (showReceiptValidation) {
          setValidationStep('validation');
        } else {
          setValidationStep('tip-entry');
        }
        break;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <DollarSign size={24} />
            Tip Adjustment - {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            {order.customerType === 'dine-in' && order.tableNumber && `Table ${order.tableNumber} • `}
            {order.customerType === 'to-go' && order.customer?.name && `${order.customer.name} • `}
            Authorized: ${order.authorizationAmount.toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tip Entry Step */}
          {validationStep === 'tip-entry' && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl mb-2">Enter Tip Amount</h3>
                <p className="text-muted-foreground">Enter the tip amount from the customer receipt</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard size={20} />
                    Payment Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Authorized Amount</Label>
                      <p className="text-lg font-semibold">${order.authorizationAmount.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">Subtotal + Tax - Discount</p>
                    </div>
                    <div>
                      <Label>Current Tip</Label>
                      <p className="text-lg font-medium">${order.currentTip.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">{order.currentTip > 0 ? 'Previously entered' : 'Not set'}</p>
                    </div>
                    <div>
                      <Label>Server</Label>
                      <p className="text-lg font-medium">{order.staffName}</p>
                      <p className="text-xs text-muted-foreground">Order created</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>${order.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax:</span>
                      <span>${order.tax.toFixed(2)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount:</span>
                        <span>-${order.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-medium border-t pt-2">
                      <span>Authorized Amount:</span>
                      <span>${order.authorizationAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Tip Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Tip Selection</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-3 mb-4">
                    {quickTipPercentages.map((percentage) => {
                      const calculatedTip = (baseAmount * percentage) / 100;
                      const isSelected = selectedTipPercentage === percentage;
                      
                      return (
                        <Button
                          key={percentage}
                          variant={isSelected ? "default" : "outline"}
                          onClick={() => handleQuickTipSelection(percentage)}
                          className="flex flex-col h-16 p-2"
                        >
                          <span className="text-lg font-semibold">{percentage}%</span>
                          <span className="text-xs">${calculatedTip.toFixed(2)}</span>
                        </Button>
                      );
                    })}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="tip-amount">Custom Tip Amount</Label>
                      <div className="relative">
                        <DollarSign size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="tip-amount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={tipAmount}
                          onChange={(e) => {
                            setTipAmount(e.target.value);
                            setSelectedTipPercentage(null);
                          }}
                          placeholder="0.00"
                          className="text-xl h-12 pl-10"
                        />
                      </div>
                    </div>

                    {tipAmount && tipValue >= 0 && (
                      <div className="p-4 bg-muted rounded-lg space-y-2">
                        <div className="flex justify-between">
                          <span>Tip Amount:</span>
                          <span className="font-semibold">${tipValue.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tip Percentage:</span>
                          <span className="font-semibold">{tipPercentage.toFixed(1)}%</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-lg font-semibold">
                          <span>Final Total:</span>
                          <span>${finalTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    )}

                    {tipPercentage > 30 && (
                      <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <AlertTriangle size={16} className="text-yellow-600" />
                        <p className="text-sm text-yellow-800">
                          High tip amount ({tipPercentage.toFixed(1)}%) - receipt validation required
                        </p>
                      </div>
                    )}

                    <Button 
                      onClick={handleTipEntry}
                      disabled={!tipAmount || tipValue < 0}
                      className="w-full h-12"
                      size="lg"
                    >
                      <Calculator size={18} className="mr-2" />
                      Continue with Tip Entry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Receipt Validation Step */}
          {validationStep === 'validation' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                  <ArrowLeft size={16} />
                </Button>
                <div>
                  <h3 className="text-xl">Receipt Validation Required</h3>
                  <p className="text-muted-foreground">Enter the total from customer receipt for verification</p>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle size={20} className="text-yellow-600" />
                    High Tip Amount Detected
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800 mb-2">
                      <strong>Validation Required:</strong> The tip amount ({tipPercentage.toFixed(1)}%) is unusually high.
                    </p>
                    <p className="text-sm text-yellow-700">
                      Please verify the total amount on the customer receipt to ensure accuracy.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Calculated Total</Label>
                      <p className="text-2xl font-semibold">${finalTotal.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Auth: ${order.authorizationAmount.toFixed(2)} + Tip: ${tipValue.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="receipt-total">Receipt Total</Label>
                      <div className="relative">
                        <DollarSign size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="receipt-total"
                          type="number"
                          step="0.01"
                          min="0"
                          value={receiptTotal}
                          onChange={(e) => setReceiptTotal(e.target.value)}
                          placeholder="0.00"
                          className="text-xl h-12 pl-10"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Enter total from customer receipt
                      </p>
                    </div>
                  </div>

                  {receiptTotalValue > 0 && (
                    <div className={`p-3 border rounded-lg ${hasDiscrepancy ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                      <div className="flex items-center gap-2">
                        {hasDiscrepancy ? (
                          <>
                            <AlertTriangle size={16} className="text-red-600" />
                            <p className="text-red-800 font-medium">
                              Discrepancy detected: ${Math.abs(receiptTotalValue - finalTotal).toFixed(2)} difference
                            </p>
                          </>
                        ) : (
                          <>
                            <CheckCircle size={16} className="text-green-600" />
                            <p className="text-green-800 font-medium">
                              Receipt total matches calculated amount
                            </p>
                          </>
                        )}
                      </div>
                      {hasDiscrepancy && (
                        <p className="text-sm text-red-700 mt-1">
                          This transaction will be flagged for manager review.
                        </p>
                      )}
                    </div>
                  )}

                  <Button 
                    onClick={handleReceiptValidation}
                    disabled={!receiptTotal || receiptTotalValue <= 0}
                    className="w-full h-12"
                    size="lg"
                  >
                    <Receipt size={18} className="mr-2" />
                    Continue with Validation
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Confirmation Step */}
          {validationStep === 'confirmation' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className={`mx-auto mb-4 p-4 rounded-full w-fit ${hasDiscrepancy ? 'bg-yellow-100' : 'bg-green-100'}`}>
                  {hasDiscrepancy ? (
                    <AlertTriangle size={32} className="text-yellow-600" />
                  ) : (
                    <CheckCircle size={32} className="text-green-600" />
                  )}
                </div>
                <h3 className="text-xl font-medium mb-2">
                  {hasDiscrepancy ? 'Confirm Tip Adjustment with Discrepancy' : 'Confirm Tip Adjustment'}
                </h3>
                <p className="text-muted-foreground">
                  Review the tip adjustment details before finalizing
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Final Transaction Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Original Authorization</Label>
                      <p className="text-lg font-semibold">${order.authorizationAmount.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label>Tip Amount</Label>
                      <p className="text-lg font-semibold text-green-600">
                        +${tipValue.toFixed(2)} ({tipPercentage.toFixed(1)}%)
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Authorized Amount:</span>
                      <span>${order.authorizationAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tip Amount:</span>
                      <span>${tipValue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg border-t pt-2">
                      <span>Final Total:</span>
                      <span>${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {receiptTotalValue > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Receipt Total:</span>
                          <span>${receiptTotalValue.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Calculated Total:</span>
                          <span>${finalTotal.toFixed(2)}</span>
                        </div>
                        {hasDiscrepancy && (
                          <div className="flex justify-between text-sm font-medium text-red-600">
                            <span>Discrepancy:</span>
                            <span>${Math.abs(receiptTotalValue - finalTotal).toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {hasDiscrepancy && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>Note:</strong> This transaction will be flagged for manager review due to the discrepancy between receipt total and calculated amount.
                      </p>
                    </div>
                  )}

                  <div className="text-sm text-muted-foreground">
                    <p>Adjusted by: {currentStaff.name}</p>
                    <p>Timestamp: {new Date().toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1 h-12"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleTipConfirmation}
                  className="flex-1 h-12"
                  size="lg"
                >
                  <CheckCircle size={18} className="mr-2" />
                  Complete Tip Adjustment
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}