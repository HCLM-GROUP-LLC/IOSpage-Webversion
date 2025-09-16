import { useState, useMemo, useCallback } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { PaymentDialog } from './PaymentDialog';
import { TipAdjustmentDialog } from './TipAdjustmentDialog';
import { toast } from 'sonner@2.0.3';
import { 
  Eye, 
  CreditCard,
  DollarSign,
  User,
  RefreshCw,
  Printer,
  Copy,
  Plus,
  Edit3,
  Utensils,
  ShoppingBag,
  Truck,
  MapPin
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
}

interface Order {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: any;
  customerType: 'dine-in' | 'to-go' | 'delivery';
  status: 'preparing' | 'ready' | 'delivered' | 'cancelled';
  items: any[];
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
  deliveryFee?: number;
  paymentStatus: 'unpaid' | 'authorized' | 'pending-tip' | 'paid' | 'refunded';
  paymentMethod?: 'card' | 'cash' | 'split';
  authorizationAmount?: number;
  paymentTimestamp?: string;
  tipAdjustmentData?: {
    adjustedBy: string;
    adjustmentTimestamp: string;
    receiptTotal?: number;
    discrepancyFlag?: boolean;
  };
  staffId: string;
  staffName: string;
  createdAt: string;
  orderNotes?: string;
  // Split order fields
  isParentOrder?: boolean;
  parentOrderId?: string;
  splitIndex?: number;
  splitTotal?: number;
}

interface Table {
  id: string;
  number: string;
  status: 'available' | 'occupied' | 'needs-cleaning';
  guests?: number;
  maxCapacity: number;
  orderId?: string;
  serverName?: string;
  occupiedTime?: Date;
  totalAmount?: number;
  section: string;
  notes?: string;
}

interface OrderContentProps {
  currentStaff: StaffMember;
  orders?: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  onPaymentProcess?: (orderId: string, paymentData: any) => void;
  onTipAdjustment?: (orderId: string, tipData: any) => void;
  onBulkTipProcess?: (orderIds: string[], tipData: any) => void;
  onSplitOrdersCreate?: (originalOrderId: string, splitOrders: any[]) => void;
  onAddOrder?: () => void;
  onModifyDineInOrder?: (order: Order) => void;
  onModifyToGoOrder?: (order: Order) => void;
  onModifyDeliveryOrder?: (order: Order) => void;
  tables?: Table[];
  onUpdateTable?: (tableId: string, updates: Partial<Table>) => void;
}

export function OrderContent({ 
  currentStaff, 
  orders = [], 
  onUpdateOrderStatus, 
  onPaymentProcess, 
  onTipAdjustment, 
  onBulkTipProcess, 
  onSplitOrdersCreate, 
  onAddOrder,
  onModifyDineInOrder,
  onModifyToGoOrder,
  onModifyDeliveryOrder,
  tables = [],
  onUpdateTable
}: OrderContentProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showTipAdjustmentDialog, setShowTipAdjustmentDialog] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
  const [tipAdjustmentOrder, setTipAdjustmentOrder] = useState<Order | null>(null);

  // Separate orders by type (hide parent orders that have been split)
  const dineInOrders = useMemo(() => 
    orders.filter(order => order.customerType === 'dine-in' && !order.isParentOrder), 
    [orders]
  );
  
  const toGoOrders = useMemo(() => 
    orders.filter(order => order.customerType === 'to-go' && !order.isParentOrder), 
    [orders]
  );

  const deliveryOrders = useMemo(() => 
    orders.filter(order => order.customerType === 'delivery' && !order.isParentOrder), 
    [orders]
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return 'default';
      case 'ready': return 'outline';
      case 'delivered': return 'secondary';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'default';
      case 'unpaid': return 'destructive';
      case 'authorized': return 'outline';
      case 'pending-tip': return 'secondary';
      case 'refunded': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'unpaid': return 'Unpaid';
      case 'authorized': return 'Authorized';
      case 'pending-tip': return 'Pending Tip';
      case 'paid': return 'Paid';
      case 'refunded': return 'Refunded';
      default: return status;
    }
  };

  const handlePayment = (order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    setPaymentOrder(order);
    setShowPaymentDialog(true);
  };

  const handleTipAdjustment = (order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    setTipAdjustmentOrder(order);
    setShowTipAdjustmentDialog(true);
  };

  const handlePaymentComplete = (orderId: string, paymentData: any) => {
    if (onPaymentProcess) {
      onPaymentProcess(orderId, paymentData);
    }
    
    // Close payment dialog first
    setShowPaymentDialog(false);
    
    // CRITICAL: This is the EXACT same logic from TableDetailDialog.tsx handlePaymentComplete
    // For dine-in orders, manually update table status after successful payment
    const orderBeingPaid = orders.find(o => o.id === orderId);
    if (orderBeingPaid && orderBeingPaid.customerType === 'dine-in' && orderBeingPaid.tableNumber && onUpdateTable) {
      // After successful payment, set table to cleaning and close all dialogs
      setTimeout(() => {
        // Find the table by table number
        const tableToUpdate = tables.find(table => table.number === orderBeingPaid.tableNumber);
        if (tableToUpdate) {
          console.log(`Orders page: Updating table ${orderBeingPaid.tableNumber} to cleaning status after payment`);
          
          onUpdateTable(tableToUpdate.id, {
            status: 'needs-cleaning',
            guests: undefined,
            orderId: undefined,
            serverName: undefined,
            occupiedTime: undefined,
            totalAmount: undefined
          });
          
          toast.success(`Payment completed! Table ${orderBeingPaid.tableNumber} is now ready for cleaning`);
        }
      }, 500); // Small delay to ensure payment processing completes
    } else {
      // For non-dine-in orders  
      const successMessage = paymentData.method === 'card' 
        ? 'Payment authorized! Awaiting tip entry.' 
        : 'Payment completed successfully!';
      
      toast(successMessage);
    }
  };

  const handleTipAdjustmentComplete = (orderId: string, tipData: any) => {
    if (onTipAdjustment) {
      onTipAdjustment(orderId, tipData);
    }
    
    // CRITICAL: Same logic as TableDetailDialog.tsx - update table status after tip adjustment
    const orderBeingTipped = orders.find(o => o.id === orderId);
    if (orderBeingTipped && orderBeingTipped.customerType === 'dine-in' && orderBeingTipped.tableNumber && onUpdateTable) {
      // After tip adjustment is complete, set table to cleaning
      setTimeout(() => {
        // Find the table by table number
        const tableToUpdate = tables.find(table => table.number === orderBeingTipped.tableNumber);
        if (tableToUpdate) {
          console.log(`Orders page: Updating table ${orderBeingTipped.tableNumber} to cleaning status after tip adjustment`);
          
          onUpdateTable(tableToUpdate.id, {
            status: 'needs-cleaning',
            guests: undefined,
            orderId: undefined,
            serverName: undefined,
            occupiedTime: undefined,
            totalAmount: undefined
          });
          
          toast.success(`Tip adjustment completed! Table ${orderBeingTipped.tableNumber} is now ready for cleaning`);
        }
      }, 500); // Small delay to ensure tip processing completes
    }
  };

  const handlePrintCopy = (order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    // Generate receipt copy data
    const receiptData = {
      orderNumber: order.orderNumber,
      timestamp: order.createdAt,
      orderType: order.customerType,
      customer: order.customer,
      tableNumber: order.tableNumber,
      items: order.items,
      subtotal: order.subtotal.toFixed(2),
      tax: order.tax.toFixed(2),
      tip: order.tip.toFixed(2),
      discount: order.discount.toFixed(2),
      total: order.total.toFixed(2),
      deliveryFee: order.deliveryFee?.toFixed(2),
      notes: order.orderNotes,
      staff: order.staffName
    };

    console.log('Receipt copy data:', receiptData);
    toast('Receipt copy printed successfully!');
    
    // In a real app, this would connect to a receipt printer
    // For demo purposes, we'll just show a success message
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const handleModifyOrder = (order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (order.customerType === 'dine-in' && onModifyDineInOrder) {
      onModifyDineInOrder(order);
    } else if (order.customerType === 'to-go' && onModifyToGoOrder) {
      onModifyToGoOrder(order);
    } else if (order.customerType === 'delivery' && onModifyDeliveryOrder) {
      onModifyDeliveryOrder(order);
    }
  };

  // Check if order can be modified (hasn't completed tip process)
  const canModifyOrder = (order: Order) => {
    return order.paymentStatus !== 'paid';
  };

  const renderOrderCard = (order: Order) => (
    <div
      key={order.id}
      className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
      onClick={() => handleViewOrder(order)}
    >
      <div className="flex items-center gap-4 flex-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold">{order.orderNumber}</p>
            <Badge variant={getStatusColor(order.status)}>
              {order.status}
            </Badge>
            <Badge variant={getPaymentStatusColor(order.paymentStatus)}>
              {getPaymentStatusText(order.paymentStatus)}
            </Badge>
            {order.splitIndex && order.splitTotal && (
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                Split {order.splitIndex}/{order.splitTotal}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {order.customerType === 'dine-in' && order.tableNumber && `Table ${order.tableNumber} • `}
            {(order.customerType === 'to-go' || order.customerType === 'delivery') && order.customer?.name && `${order.customer.name} • `}
            {order.createdAt}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <User size={16} />
          <span className="text-sm">{order.staffName}</span>
        </div>

        <div className="text-sm text-muted-foreground">
          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="font-semibold">${order.total.toFixed(2)}</p>
          {order.paymentStatus === 'unpaid' && (
            <p className="text-sm text-destructive">Payment pending</p>
          )}
          {order.paymentStatus === 'pending-tip' && (
            <p className="text-sm text-orange-600">Awaiting tip entry</p>
          )}
          {order.paymentStatus === 'authorized' && (
            <p className="text-sm text-blue-600">Card authorized</p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {(() => {
            // CRITICAL: Use the latest order data from orders array, not the stale order parameter
            const currentOrder = orders.find(o => o.id === order.id) || order;
            // Hide Modify button when Add Tip button appears (pending-tip) or when payment is completed (paid)
            const canModify = currentOrder.paymentStatus !== 'paid' && currentOrder.paymentStatus !== 'pending-tip';
            return canModify && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={(e) => handleModifyOrder(currentOrder, e)}
              >
                <Edit3 size={14} className="mr-1" />
                Modify
              </Button>
            );
          })()}

          {order.paymentStatus === 'unpaid' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => handlePayment(order, e)}
            >
              <CreditCard size={14} className="mr-1" />
              Pay
            </Button>
          )}
          
          {order.paymentStatus === 'pending-tip' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => handleTipAdjustment(order, e)}
            >
              <DollarSign size={14} className="mr-1" />
              Add Tip
            </Button>
          )}
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={(e) => handlePrintCopy(order, e)}
          >
            <Copy size={14} className="mr-1" />
            Print Copy
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Orders</h1>
          <p className="text-muted-foreground">Manage active orders and payments</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <RefreshCw size={16} className="mr-2" />
            Refresh
          </Button>
          <Button onClick={onAddOrder} size="sm">
            <Plus size={16} className="mr-2" />
            Add Order
          </Button>
        </div>
      </div>

      {/* Orders Tabs */}
      <Tabs defaultValue="dine-in" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dine-in" className="flex items-center gap-2">
            <Utensils size={16} />
            Dine-In Orders ({dineInOrders.length})
          </TabsTrigger>
          <TabsTrigger value="pickup" className="flex items-center gap-2">
            <ShoppingBag size={16} />
            Pick-up/To-Go Orders ({toGoOrders.length})
          </TabsTrigger>
          <TabsTrigger value="delivery" className="flex items-center gap-2">
            <Truck size={16} />
            Delivery Orders ({deliveryOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dine-in" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {dineInOrders.length === 0 ? (
                <div className="text-center py-16">
                  <Utensils size={48} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No dine-in orders</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {dineInOrders.map(renderOrderCard)}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pickup" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {toGoOrders.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag size={48} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No pick-up/to-go orders</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {toGoOrders.map(renderOrderCard)}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {deliveryOrders.length === 0 ? (
                <div className="text-center py-16">
                  <Truck size={48} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No delivery orders</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {deliveryOrders.map(renderOrderCard)}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Details Dialog */}
      <Dialog open={showOrderDetails} onOpenChange={setShowOrderDetails}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye size={20} />
              Order Details - {selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              View complete order information including items, customer details, and payment status.
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-4">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Order Type</Label>
                  <p className="font-medium">{selectedOrder.customerType}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusColor(selectedOrder.status)}>
                      {selectedOrder.status}
                    </Badge>
                    <Badge variant={getPaymentStatusColor(selectedOrder.paymentStatus)}>
                      {getPaymentStatusText(selectedOrder.paymentStatus)}
                    </Badge>
                  </div>
                </div>
                {selectedOrder.tableNumber && (
                  <div>
                    <Label>Table Number</Label>
                    <p className="font-medium">{selectedOrder.tableNumber}</p>
                  </div>
                )}
                {selectedOrder.customer && (
                  <div className="col-span-2">
                    <Label>Customer Information</Label>
                    <div className="space-y-1">
                      <p className="font-medium">{selectedOrder.customer.name}</p>
                      <p className="text-sm text-muted-foreground">{selectedOrder.customer.phone}</p>
                      {selectedOrder.customerType === 'delivery' && selectedOrder.customer.address && (
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                          <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                          <span>{selectedOrder.customer.address}</span>
                        </div>
                      )}
                      {selectedOrder.customer.estimatedPickupTime && (
                        <p className="text-sm text-muted-foreground">
                          Pickup: {selectedOrder.customer.estimatedPickupTime}
                        </p>
                      )}
                      {selectedOrder.customer.estimatedDeliveryTime && (
                        <p className="text-sm text-muted-foreground">
                          Delivery: {selectedOrder.customer.estimatedDeliveryTime}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                <div>
                  <Label>Server</Label>
                  <p className="font-medium">{selectedOrder.staffName}</p>
                </div>
                <div>
                  <Label>Order Time</Label>
                  <p className="font-medium">{selectedOrder.createdAt}</p>
                </div>
              </div>

              <Separator />

              {/* Order Items */}
              <div>
                <Label>Order Items</Label>
                <ScrollArea className="h-[200px] mt-2">
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-start p-3 bg-muted rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.menuItem.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            ${item.menuItem.price.toFixed(2)} each
                          </p>
                          {item.customizations && (
                            <div className="mt-1 space-y-1">
                              {item.customizations.extras.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {item.customizations.extras.map((extra: string, idx: number) => (
                                    <Badge key={idx} variant="secondary" className="text-xs">
                                      +{extra}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {item.customizations.removals.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {item.customizations.removals.map((removal: string, idx: number) => (
                                    <Badge key={idx} variant="destructive" className="text-xs">
                                      {removal}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {item.customizations.notes && (
                                <p className="text-xs text-blue-600">
                                  Note: {item.customizations.notes}
                                </p>
                              )}
                            </div>
                          )}
                          {item.notes && (
                            <p className="text-sm text-blue-600 mt-1">
                              Note: {item.notes}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="font-medium">{item.quantity}x</span>
                          <p className="font-semibold">
                            ${(item.menuItem.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <Separator />

              {/* Order Summary */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>${selectedOrder.tax.toFixed(2)}</span>
                </div>
                {selectedOrder.deliveryFee && selectedOrder.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
                    <span>${selectedOrder.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {selectedOrder.tip > 0 && (
                  <div className="flex justify-between">
                    <span>Tip:</span>
                    <span>${selectedOrder.tip.toFixed(2)}</span>
                  </div>
                )}
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount:</span>
                    <span>-${selectedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {selectedOrder.orderNotes && (
                <>
                  <Separator />
                  <div>
                    <Label>Order Notes</Label>
                    <p className="mt-1 p-2 bg-muted rounded">{selectedOrder.orderNotes}</p>
                  </div>
                </>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                {(() => {
                  // Get the current order from the orders array to ensure we have the latest state
                  const currentOrder = orders.find(o => o.id === selectedOrder.id) || selectedOrder;
                  return canModifyOrder(currentOrder) && (
                    <Button 
                      variant="outline"
                      onClick={() => handleModifyOrder(currentOrder, {} as React.MouseEvent)}
                    >
                      <Edit3 size={16} className="mr-2" />
                      Modify Order
                    </Button>
                  );
                })()}
                
                <Button 
                  variant="outline" 
                  onClick={() => handlePrintCopy(selectedOrder, {} as React.MouseEvent)}
                >
                  <Printer size={16} className="mr-2" />
                  Print Copy
                </Button>
                
                {(() => {
                  // Get the current order from the orders array to ensure we have the latest state
                  const currentOrder = orders.find(o => o.id === selectedOrder.id) || selectedOrder;
                  return (
                    <>
                      {currentOrder.paymentStatus === 'unpaid' && (
                        <Button 
                          onClick={(e) => handlePayment(currentOrder, e)}
                        >
                          <CreditCard size={16} className="mr-2" />
                          Process Payment
                        </Button>
                      )}
                      
                      {currentOrder.paymentStatus === 'pending-tip' && (
                        <Button 
                          onClick={() => handleTipAdjustment(currentOrder, {} as React.MouseEvent)}
                        >
                          <DollarSign size={16} className="mr-2" />
                          Add Tip
                        </Button>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <PaymentDialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
        order={paymentOrder}
        onPaymentComplete={handlePaymentComplete}
        onSplitOrdersCreate={onSplitOrdersCreate || (() => {})}
        currentStaff={currentStaff}
      />

      {/* Tip Adjustment Dialog */}
      <TipAdjustmentDialog
        open={showTipAdjustmentDialog}
        onOpenChange={setShowTipAdjustmentDialog}
        order={tipAdjustmentOrder ? {
          id: tipAdjustmentOrder.id,
          orderNumber: tipAdjustmentOrder.orderNumber,
          tableNumber: tipAdjustmentOrder.tableNumber,
          customer: tipAdjustmentOrder.customer,
          customerType: tipAdjustmentOrder.customerType,
          subtotal: tipAdjustmentOrder.subtotal,
          tax: tipAdjustmentOrder.tax,
          discount: tipAdjustmentOrder.discount,
          authorizationAmount: tipAdjustmentOrder.authorizationAmount || (tipAdjustmentOrder.subtotal + tipAdjustmentOrder.tax - tipAdjustmentOrder.discount),
          currentTip: tipAdjustmentOrder.tip,
          staffId: tipAdjustmentOrder.staffId,
          staffName: tipAdjustmentOrder.staffName,
          createdAt: tipAdjustmentOrder.createdAt,
          paymentTimestamp: tipAdjustmentOrder.paymentTimestamp || tipAdjustmentOrder.createdAt
        } : null}
        onTipAdjustment={handleTipAdjustmentComplete}
        currentStaff={currentStaff}
      />
    </div>
  );
}