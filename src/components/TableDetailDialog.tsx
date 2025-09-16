import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { PaymentDialog } from './PaymentDialog';
import { toast } from 'sonner@2.0.3';
import { 
  Users, 
  ShoppingCart, 
  ArrowRightLeft,
  Plus,
  Minus,
  Clock,
  Receipt,
  UserCheck,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Edit3,
  CreditCard,
  RefreshCw,
  FileText,
  DollarSign
} from 'lucide-react';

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

interface TableInfo {
  number: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  currentGuests?: number;
  server?: string;
}

interface OrderFromApp {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: any;
  customerType: 'dine-in' | 'to-go';
  status: 'preparing' | 'ready' | 'delivered' | 'cancelled';
  items: any[];
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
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
}

interface TableDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: Table | null;
  onTableUpdate: (tableId: string, updates: Partial<Table>) => void;
  currentStaff: {
    id: string;
    name: string;
    role: string;
    pin: string;
  };
  availableTables: Table[];
  onDineInOrder?: (table: TableInfo, orderToModify?: OrderFromApp) => void;
  orders?: OrderFromApp[];
  onPaymentProcess?: (orderId: string, paymentData: any) => void;
}

export function TableDetailDialog({
  open,
  onOpenChange,
  table,
  onTableUpdate,
  currentStaff,
  availableTables,
  onDineInOrder,
  orders = [],
  onPaymentProcess
}: TableDetailDialogProps) {
  const [guestCount, setGuestCount] = useState(table?.guests || 2);
  const [selectedTransferTable, setSelectedTransferTable] = useState<string>('');
  const [transferGuestCount, setTransferGuestCount] = useState(table?.guests || 0);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  
  // Dialog states for new integrated functionality
  const [guestManagementOpen, setGuestManagementOpen] = useState(false);
  const [tableTransferOpen, setTableTransferOpen] = useState(false);
  const [clearTableOpen, setClearTableOpen] = useState(false);

  // Sync local state with table prop changes
  useEffect(() => {
    if (table) {
      setGuestCount(table.guests || 2);
      setTransferGuestCount(table.guests || 0);
    }
  }, [table?.guests, table?.id]);

  // Find real order data for this table
  const currentOrder = table?.status === 'occupied' && table.orderId ? 
    orders.find(order => order.orderNumber === table.orderId) : null;

  if (!table) return null;

  const formatOccupiedTime = (time: Date) => {
    const minutes = Math.floor((Date.now() - time.getTime()) / 60000);
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getStatusColor = (status: Table['status']) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'occupied': return 'bg-red-100 text-red-800';
      case 'needs-cleaning': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'unpaid': return 'bg-red-100 text-red-800';
      case 'authorized': return 'bg-blue-100 text-blue-800';
      case 'pending-tip': return 'bg-orange-100 text-orange-800';
      case 'refunded': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const handleSeatGuests = () => {
    onTableUpdate(table.id, {
      status: 'occupied',
      guests: guestCount,
      serverName: currentStaff.name,
      occupiedTime: new Date()
    });
    toast.success(`Table ${table.number} seated with ${guestCount} guests`);
    onOpenChange(false);
  };

  const handleUpdateGuests = () => {
    onTableUpdate(table.id, { guests: guestCount });
    toast.success(`Updated guest count to ${guestCount}`);
    setGuestManagementOpen(false);
  };

  const handleTableTransfer = () => {
    if (!selectedTransferTable) {
      toast.error('Please select a destination table');
      return;
    }

    // Update current table to available
    onTableUpdate(table.id, {
      status: 'needs-cleaning',
      guests: undefined,
      orderId: undefined,
      serverName: undefined,
      occupiedTime: undefined,
      totalAmount: undefined
    });

    // Update destination table to occupied
    onTableUpdate(selectedTransferTable, {
      status: 'occupied',
      guests: transferGuestCount,
      serverName: table.serverName,
      occupiedTime: table.occupiedTime,
      orderId: table.orderId,
      totalAmount: table.totalAmount
    });

    toast.success(`Guests transferred from Table ${table.number} to Table ${selectedTransferTable}`);
    setTableTransferOpen(false);
    onOpenChange(false);
  };

  const handleClearTable = () => {
    onTableUpdate(table.id, {
      status: 'needs-cleaning',
      guests: undefined,
      orderId: undefined,
      serverName: undefined,
      occupiedTime: undefined,
      totalAmount: undefined
    });
    toast.success(`Table ${table.number} cleared and marked for cleaning`);
    setClearTableOpen(false);
    onOpenChange(false);
  };

  const handleMarkClean = () => {
    onTableUpdate(table.id, { status: 'available' });
    toast.success(`Table ${table.number} is now available`);
    onOpenChange(false);
  };

  const handleStartOrder = () => {
    if (!onDineInOrder) {
      toast.error('Ordering interface not available');
      return;
    }

    const tableInfo: TableInfo = {
      number: table.number,
      capacity: table.maxCapacity,
      status: table.status as 'available' | 'occupied' | 'reserved' | 'cleaning',
      currentGuests: table.guests,
      server: table.serverName
    };

    // If there's a current order and table is occupied, pass it for modification
    const orderToModify = (table.status === 'occupied' && currentOrder) ? currentOrder : undefined;

    onDineInOrder(tableInfo, orderToModify);
    onOpenChange(false);
  };

  const handlePrintBill = () => {
    if (!currentOrder) {
      toast.error('No order yet - cannot print bill');
      return;
    }
    toast.success(`Printing bill for Table ${table.number} - Order ${currentOrder.orderNumber}`);
  };

  const handleProcessPayment = () => {
    if (!currentOrder) {
      toast.error('No order yet - cannot process payment');
      return;
    }
    setShowPaymentDialog(true);
  };

  const handlePaymentComplete = (orderId: string, paymentData: any) => {
    if (onPaymentProcess) {
      onPaymentProcess(orderId, paymentData);
    }
    
    // Close payment dialog first
    setShowPaymentDialog(false);
    
    // After successful payment, automatically set table to cleaning and close all dialogs
    setTimeout(() => {
      onTableUpdate(table.id, {
        status: 'needs-cleaning',
        guests: undefined,
        orderId: undefined,
        serverName: undefined,
        occupiedTime: undefined,
        totalAmount: undefined
      });
      
      // Close all dialogs
      setGuestManagementOpen(false);
      setTableTransferOpen(false);
      setClearTableOpen(false);
      onOpenChange(false);
      
      toast.success(`Payment completed! Table ${table.number} is now ready for cleaning`);
    }, 500); // Small delay to ensure payment processing completes
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              Table {table.number} - Section {table.section}
              <Badge className={getStatusColor(table.status)}>
                {table.status === 'available' && 'Available'}
                {table.status === 'occupied' && 'Occupied'}  
                {table.status === 'needs-cleaning' && 'Needs Cleaning'}
              </Badge>
            </DialogTitle>
            <DialogDescription>
              Unified table management and order overview
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-6">
            {/* Order Details - Full item list when order exists */}
            {currentOrder && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Order Items</span>
                    <div className="flex gap-2">
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-3">
                      {currentOrder.items.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{item.menuItem.name}</span>
                              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                {currentOrder.status}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Qty: {item.quantity} | ${item.menuItem.price.toFixed(2)} each
                              {item.customizations && item.customizations.extras.length > 0 && (
                                <span className="block">Extras: {item.customizations.extras.join(', ')}</span>
                              )}
                              {item.customizations && item.customizations.removals.length > 0 && (
                                <span className="block">Remove: {item.customizations.removals.join(', ')}</span>
                              )}
                              {item.notes && <span className="block">Note: {item.notes}</span>}
                            </div>
                          </div>
                          <div className="font-medium">
                            ${(item.quantity * item.menuItem.price).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {table.status === 'available' && (
                    <>
                      <div className="col-span-2 lg:col-span-1 space-y-2">
                        <Label>Guest Count</Label>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{guestCount}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setGuestCount(Math.min(table.maxCapacity, guestCount + 1))}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <Button onClick={handleSeatGuests} className="h-full">
                        <UserCheck className="h-4 w-4 mr-2" />
                        Seat Guests
                      </Button>
                      <Button variant="outline" onClick={handleStartOrder} className="h-full">
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Quick Order
                      </Button>
                    </>
                  )}

                  {table.status === 'occupied' && (
                    <>
                      <Button onClick={handleStartOrder}>
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {currentOrder ? 'Modify Order' : 'Order'}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handlePrintBill}
                        disabled={!currentOrder}
                      >
                        <Receipt className="h-4 w-4 mr-2" />
                        Print Bill
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleProcessPayment}
                        disabled={!currentOrder}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Process Payment
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                      </Button>
                      
                      {/* New integrated action buttons */}
                      <Button 
                        variant="outline" 
                        onClick={() => setGuestManagementOpen(true)}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        Manage Guests
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setTableTransferOpen(true)}
                      >
                        <ArrowRightLeft className="h-4 w-4 mr-2" />
                        Transfer Table
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={() => setClearTableOpen(true)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear Table
                      </Button>
                    </>
                  )}

                  {table.status === 'needs-cleaning' && (
                    <Button onClick={handleMarkClean} className="col-span-full">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Clean & Available
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      {/* Guest Management Dialog */}
      <Dialog open={guestManagementOpen} onOpenChange={setGuestManagementOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Guest Management
            </DialogTitle>
            <DialogDescription>
              Update the guest count for Table {table.number}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Current Guests:</Label>
              <span className="font-medium">{table.guests || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <Label>New Guest Count:</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-medium">{guestCount}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGuestCount(Math.min(table.maxCapacity, guestCount + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setGuestManagementOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateGuests}
                disabled={guestCount === table.guests}
                className="flex-1"
              >
                Update Guest Count
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Table Transfer Dialog */}
      <Dialog open={tableTransferOpen} onOpenChange={setTableTransferOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4" />
              Table Transfer
            </DialogTitle>
            <DialogDescription>
              Transfer guests from Table {table.number} to another table
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Transfer to Table:</Label>
              <Select value={selectedTransferTable} onValueChange={setSelectedTransferTable}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select destination table" />
                </SelectTrigger>
                <SelectContent>
                  {availableTables
                    .filter(t => t.status === 'available' && t.id !== table.id)
                    .map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        Table {t.number} - Section {t.section} (Capacity: {t.maxCapacity})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Guest Count to Transfer:</Label>
              <div className="flex items-center gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTransferGuestCount(Math.max(1, transferGuestCount - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-medium">{transferGuestCount}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTransferGuestCount(transferGuestCount + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setTableTransferOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleTableTransfer}
                disabled={!selectedTransferTable}
                className="flex-1"
              >
                Transfer Guests
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Clear Table Dialog */}
      <AlertDialog open={clearTableOpen} onOpenChange={setClearTableOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Clear Table {table.number}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will clear Table {table.number} and mark it for cleaning. The current order will be closed. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleClearTable} 
              className="bg-destructive text-destructive-foreground"
            >
              Clear Table
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Payment Dialog */}
      {currentOrder && (
        <PaymentDialog
          open={showPaymentDialog}
          onOpenChange={setShowPaymentDialog}
          order={currentOrder}
          onPaymentComplete={handlePaymentComplete}
          currentStaff={currentStaff}
        />
      )}
    </>
  );
}