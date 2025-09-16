import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  RefreshCw, 
  Calendar,
  DollarSign,
  CreditCard,
  Clock,
  User,
  FileText,
  AlertTriangle,
  ChevronRight,
  ArrowLeft,
  MoreHorizontal,
  Trash2,
  Edit,
  Mail
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
}

interface OrderItem {
  id: string;
  menuItem: { name: string; price: number };
  quantity: number;
  customizations?: {
    extras: string[];
    removals: string[];
    notes: string;
  };
  notes?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: {
    name: string;
    phone: string;
    notes?: string;
    estimatedPickupTime?: string;
  };
  customerType: 'dine-in' | 'to-go' | 'delivery';
  status: 'preparing' | 'ready' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
  deliveryFee?: number; // For delivery orders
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

interface TransactionItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
}

interface Transaction {
  id: string;
  orderNumber: string;
  date: string;
  time: string;
  staffId: string;
  staffName: string;
  items: TransactionItem[];
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'digital' | 'split';
  paymentDetails?: {
    cardLast4?: string;
    digitalProvider?: string;
    splitMethods?: { method: string; amount: number }[];
  };
  status: 'completed' | 'refunded' | 'partial-refund' | 'pending';
  refundAmount?: number;
  refundReason?: string;
  refundedAt?: string;
  refundedBy?: string;
  customerType: 'dine-in' | 'to-go' | 'delivery';
  tableNumber?: string;
  notes?: string;
}

interface TransactionContentProps {
  currentStaff: StaffMember;
  orders?: Order[];
  staffMembers?: StaffMember[];
}

export function TransactionContent({ currentStaff, orders = [], staffMembers = [] }: TransactionContentProps) {
  const [viewMode, setViewMode] = useState<'list' | 'details' | 'refund'>('list');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('today');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [staffFilter, setStaffFilter] = useState('all');
  
  // Refund form
  const [refundType, setRefundType] = useState<'full' | 'partial'>('full');
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundReason, setRefundReason] = useState('');
  const [selectedRefundItems, setSelectedRefundItems] = useState<string[]>([]);

  const canViewAllTransactions = currentStaff.role === 'Manager' || currentStaff.role === 'Admin';
  const canProcessRefunds = currentStaff.role === 'Manager' || currentStaff.role === 'Admin';

  // Transform completed orders into transactions
  const transactions = useMemo(() => {
    // Show all orders that are paid (completed transactions) regardless of delivery status
    const completedOrders = orders.filter(order => 
      order.paymentStatus === 'paid'
    );

    return completedOrders.map(order => {
      const transactionItems: TransactionItem[] = order.items.map(item => ({
        id: item.id,
        name: item.menuItem.name,
        quantity: item.quantity,
        unitPrice: item.menuItem.price,
        totalPrice: item.menuItem.price * item.quantity,
        category: 'general' // Default category since we don't have category info in menu items
      }));

      // Parse date and time from payment timestamp or created at
      const timestamp = order.paymentTimestamp ? new Date(order.paymentTimestamp) : new Date(order.createdAt);
      const date = timestamp.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const time = timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

      // Map payment method
      let paymentMethod: 'cash' | 'card' | 'digital' | 'split' = 'card';
      if (order.paymentMethod === 'cash') paymentMethod = 'cash';
      else if (order.paymentMethod === 'split') paymentMethod = 'split';
      else paymentMethod = 'card'; // Default to card for 'card' and other methods

      const transaction: Transaction = {
        id: order.id,
        orderNumber: order.orderNumber,
        date,
        time,
        staffId: order.staffId,
        staffName: order.staffName,
        items: transactionItems,
        subtotal: order.subtotal,
        tax: order.tax,
        tip: order.tip,
        total: order.total,
        paymentMethod,
        paymentDetails: order.paymentMethod === 'card' ? { cardLast4: '****' } : undefined,
        status: order.paymentStatus === 'refunded' ? 'refunded' : 'completed',
        customerType: order.customerType,
        tableNumber: order.tableNumber,
        notes: order.orderNotes
      };

      return transaction;
    });
  }, [orders]);

  // Filter transactions based on staff role
  const visibleTransactions = useMemo(() => {
    let filtered = canViewAllTransactions 
      ? transactions 
      : transactions.filter(t => t.staffId === currentStaff.id);
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }

    // Apply payment filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(t => t.paymentMethod === paymentFilter);
    }

    // Apply staff filter (only for managers)
    if (staffFilter !== 'all' && canViewAllTransactions) {
      filtered = filtered.filter(t => t.staffId === staffFilter);
    }

    return filtered.sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());
  }, [transactions, searchQuery, statusFilter, paymentFilter, staffFilter, canViewAllTransactions, currentStaff.id]);

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card': return <CreditCard size={16} />;
      case 'cash': return <DollarSign size={16} />;
      case 'digital': return <CreditCard size={16} />;
      case 'split': return <CreditCard size={16} />;
      default: return <DollarSign size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'refunded': return 'destructive';
      case 'partial-refund': return 'secondary';
      case 'pending': return 'outline';
      default: return 'default';
    }
  };

  const handleTransactionClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setViewMode('details');
  };

  const handleRefundClick = (transaction: Transaction) => {
    if (!canProcessRefunds) {
      toast('Access denied - Only managers can process refunds');
      return;
    }
    setSelectedTransaction(transaction);
    setRefundAmount(transaction.total);
    setRefundReason('');
    setSelectedRefundItems([]);
    setRefundDialogOpen(true);
  };

  const handleProcessRefund = () => {
    if (!selectedTransaction || !refundReason.trim()) {
      toast('Please provide a refund reason');
      return;
    }

    const finalRefundAmount = refundType === 'full' ? selectedTransaction.total : refundAmount;
    
    // Note: In a real implementation, you would call a refund processing function
    // For now, we just show a success message
    toast(`${refundType === 'full' ? 'Full' : 'Partial'} refund processed: $${finalRefundAmount.toFixed(2)}`);
    setRefundDialogOpen(false);
    setViewMode('list');
  };

  const handleExport = (format: 'csv' | 'email') => {
    const exportData = visibleTransactions.map(t => ({
      'Order Number': t.orderNumber,
      'Date': t.date,
      'Time': t.time,
      'Staff': t.staffName,
      'Total': `$${t.total.toFixed(2)}`,
      'Payment Method': t.paymentMethod,
      'Status': t.status,
      'Customer Type': t.customerType
    }));

    if (format === 'csv') {
      // Mock CSV export
      toast(`Exported ${exportData.length} transactions to CSV`);
    } else {
      // Mock email export
      toast(`Transaction report emailed to management`);
    }
    setExportDialogOpen(false);
  };

  const renderListView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Transaction</h1>
          <p className="text-muted-foreground">
            {canViewAllTransactions ? 'View and manage all completed transactions' : 'View your completed transactions'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Download size={16} className="mr-2" />
                Export
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export Transactions</DialogTitle>
                <DialogDescription>
                  Export transaction data in your preferred format
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Export {visibleTransactions.length} filtered transactions
                </p>
                <div className="flex gap-3">
                  <Button onClick={() => handleExport('csv')} className="flex-1">
                    <FileText size={16} className="mr-2" />
                    Download CSV
                  </Button>
                  <Button onClick={() => handleExport('email')} variant="outline" className="flex-1">
                    <Mail size={16} className="mr-2" />
                    Email Report
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter size={18} />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Date Filter */}
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
                <SelectItem value="partial-refund">Partial Refund</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>

            {/* Payment Filter */}
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payment Methods</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="card">Card</SelectItem>
                <SelectItem value="digital">Digital</SelectItem>
                <SelectItem value="split">Split Payment</SelectItem>
              </SelectContent>
            </Select>

            {/* Staff Filter (only for managers) */}
            {canViewAllTransactions && (
              <Select value={staffFilter} onValueChange={setStaffFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Staff</SelectItem>
                  {staffMembers.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Completed Transactions ({visibleTransactions.length})</CardTitle>
            <div className="text-sm text-muted-foreground">
              Total: ${visibleTransactions.reduce((sum, t) => sum + t.total, 0).toFixed(2)}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {visibleTransactions.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">
                {orders.length === 0 
                  ? "No transactions yet. Complete some orders to see them here." 
                  : "No completed transactions found. Only orders with 'paid' status appear here."
                }
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {visibleTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                  onClick={() => handleTransactionClick(transaction)}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{transaction.orderNumber}</p>
                        <Badge variant={getStatusColor(transaction.status)}>
                          {transaction.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {transaction.date} • {transaction.time}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getPaymentMethodIcon(transaction.paymentMethod)}
                      <span className="text-sm capitalize">{transaction.paymentMethod}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span className="text-sm">{transaction.staffName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{transaction.customerType}</Badge>
                      {transaction.tableNumber && (
                        <span className="text-sm text-muted-foreground">Table {transaction.tableNumber}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">${transaction.total.toFixed(2)}</p>
                      {transaction.refundAmount && (
                        <p className="text-sm text-destructive">
                          -${transaction.refundAmount.toFixed(2)} refunded
                        </p>
                      )}
                    </div>
                    
                    {canProcessRefunds && transaction.status === 'completed' && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRefundClick(transaction);
                        }}
                      >
                        <RefreshCw size={14} className="mr-1" />
                        Refund
                      </Button>
                    )}

                    <ChevronRight size={16} className="text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Process Refund - {selectedTransaction?.orderNumber}</DialogTitle>
            <DialogDescription>
              Process a full or partial refund for this transaction. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {selectedTransaction && (
              <>
                {/* Transaction Summary */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Order Total</p>
                      <p className="font-semibold">${selectedTransaction.total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment Method</p>
                      <p className="font-semibold capitalize">{selectedTransaction.paymentMethod}</p>
                    </div>
                  </div>
                </div>

                {/* Refund Type */}
                <div className="space-y-3">
                  <Label>Refund Type</Label>
                  <RadioGroup 
                    value={refundType} 
                    onValueChange={(value: 'full' | 'partial') => {
                      setRefundType(value);
                      if (value === 'full') {
                        setRefundAmount(selectedTransaction.total);
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="full" id="full-refund" />
                      <Label htmlFor="full-refund">Full Refund</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="partial" id="partial-refund" />
                      <Label htmlFor="partial-refund">Partial Refund</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Partial Refund Options */}
                {refundType === 'partial' && (
                  <div className="space-y-4">
                    <div>
                      <Label>Refund Amount</Label>
                      <Input
                        type="number"
                        step="0.01"
                        max={selectedTransaction.total}
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>
                    
                    <div>
                      <Label>Items to Refund</Label>
                      <div className="space-y-2 mt-2">
                        {selectedTransaction.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={selectedRefundItems.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedRefundItems([...selectedRefundItems, item.id]);
                                  } else {
                                    setSelectedRefundItems(selectedRefundItems.filter(id => id !== item.id));
                                  }
                                }}
                              />
                              <span>{item.name}</span>
                            </div>
                            <span>${item.totalPrice.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Refund Reason */}
                <div>
                  <Label>Refund Reason *</Label>
                  <Select value={refundReason} onValueChange={setRefundReason}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select refund reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer-complaint">Customer Complaint</SelectItem>
                      <SelectItem value="food-quality">Food Quality Issue</SelectItem>
                      <SelectItem value="wrong-order">Wrong Order</SelectItem>
                      <SelectItem value="service-issue">Service Issue</SelectItem>
                      <SelectItem value="manager-discretion">Manager Discretion</SelectItem>
                      <SelectItem value="payment-error">Payment Error</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert>
                  <AlertTriangle size={16} />
                  <AlertDescription>
                    This action cannot be undone. The refund will be processed immediately and reflected in today's reports.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setRefundDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleProcessRefund}
                    disabled={!refundReason}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Process Refund
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );

  const renderDetailsView = () => {
    if (!selectedTransaction) return null;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setViewMode('list')}>
            <ArrowLeft size={16} className="mr-2" />
            Back to Transactions
          </Button>
          {canProcessRefunds && selectedTransaction.status === 'completed' && (
            <Button 
              variant="destructive" 
              onClick={() => handleRefundClick(selectedTransaction)}
            >
              <RefreshCw size={16} className="mr-2" />
              Process Refund
            </Button>
          )}
        </div>

        {/* Transaction Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Order Details</CardTitle>
                  <Badge variant={getStatusColor(selectedTransaction.status)}>
                    {selectedTransaction.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Order Number</p>
                    <p className="font-semibold">{selectedTransaction.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date & Time</p>
                    <p className="font-semibold">{selectedTransaction.date} • {selectedTransaction.time}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Staff Member</p>
                    <p className="font-semibold">{selectedTransaction.staffName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Customer Type</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{selectedTransaction.customerType}</Badge>
                      {selectedTransaction.tableNumber && (
                        <span className="text-sm">Table {selectedTransaction.tableNumber}</span>
                      )}
                    </div>
                  </div>
                </div>

                {selectedTransaction.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground">Notes</p>
                    <p className="text-sm bg-muted/50 p-2 rounded">{selectedTransaction.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Items */}
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedTransaction.items.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between py-2">
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} × ${item.unitPrice.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-semibold">${item.totalPrice.toFixed(2)}</p>
                    </div>
                  ))}
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${selectedTransaction.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>${selectedTransaction.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tip</span>
                      <span>${selectedTransaction.tip.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>${selectedTransaction.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment & Status */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  {getPaymentMethodIcon(selectedTransaction.paymentMethod)}
                  <span className="font-medium capitalize">{selectedTransaction.paymentMethod}</span>
                </div>

                {selectedTransaction.paymentDetails?.cardLast4 && (
                  <div>
                    <p className="text-sm text-muted-foreground">Card</p>
                    <p className="font-mono">**** **** **** {selectedTransaction.paymentDetails.cardLast4}</p>
                  </div>
                )}

                {selectedTransaction.paymentDetails?.digitalProvider && (
                  <div>
                    <p className="text-sm text-muted-foreground">Digital Payment</p>
                    <p>{selectedTransaction.paymentDetails.digitalProvider}</p>
                  </div>
                )}

                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Clock size={16} />
                    <span className="text-sm">Payment processed successfully</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Refund Information */}
            {selectedTransaction.refundAmount && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-destructive">Refund Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Refund Amount</p>
                    <p className="font-semibold text-destructive">
                      -${selectedTransaction.refundAmount.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reason</p>
                    <p className="text-sm">{selectedTransaction.refundReason}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Processed by</p>
                    <p className="text-sm">{selectedTransaction.refundedBy}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="text-sm">{selectedTransaction.refundedAt}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (viewMode === 'details') {
    return renderDetailsView();
  }

  return renderListView();
}