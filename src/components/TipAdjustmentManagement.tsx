import { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { TipAdjustmentDialog } from './TipAdjustmentDialog';
import { toast } from 'sonner@2.0.3';
import { 
  Search, 
  Filter, 
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  User,
  CreditCard,
  ChevronDown,
  Calculator,
  Eye,
  RefreshCw,
  Download
} from 'lucide-react';

interface PendingTipAdjustment {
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
  authorizationAmount: number;
  currentTip: number;
  staffId: string;
  staffName: string;
  createdAt: string;
  paymentTimestamp: string;
  priority: 'normal' | 'high' | 'urgent';
  estimatedFinalTotal?: number;
  receiptTotal?: number;
  hasDiscrepancy?: boolean;
  lastUpdated: string;
}

interface TipAdjustmentManagementProps {
  currentStaff: { id: string; name: string; role: string };
  pendingAdjustments: PendingTipAdjustment[];
  onTipAdjustment: (orderId: string, tipData: any) => void;
  onBulkProcess?: (orderIds: string[], tipData: any) => void;
}

export function TipAdjustmentManagement({ 
  currentStaff, 
  pendingAdjustments = [],
  onTipAdjustment,
  onBulkProcess
}: TipAdjustmentManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'normal' | 'high' | 'urgent'>('all');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<PendingTipAdjustment | null>(null);
  const [showTipDialog, setShowTipDialog] = useState(false);
  const [bulkTipAmount, setBulkTipAmount] = useState('');
  const [showBulkEntry, setShowBulkEntry] = useState(false);

  // Filter and search logic
  const filteredAdjustments = useMemo(() => {
    let filtered = pendingAdjustments;
    
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(adj => adj.priority === priorityFilter);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(adj =>
        adj.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adj.tableNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adj.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adj.staffName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => {
      // Sort by priority first, then by age
      const priorityOrder = { urgent: 3, high: 2, normal: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return new Date(a.paymentTimestamp).getTime() - new Date(b.paymentTimestamp).getTime();
    });
  }, [pendingAdjustments, priorityFilter, searchQuery]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'default';
      case 'normal': return 'secondary';
      default: return 'secondary';
    }
  };

  const getTimeSincePayment = (timestamp: string) => {
    const now = new Date();
    const paymentTime = new Date(timestamp);
    const diffMinutes = Math.floor((now.getTime() - paymentTime.getTime()) / (1000 * 60));
    
    if (diffMinutes < 60) {
      return `${diffMinutes}m ago`;
    } else if (diffMinutes < 1440) {
      return `${Math.floor(diffMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffMinutes / 1440)}d ago`;
    }
  };

  const handleSelectOrder = useCallback((orderId: string, checked: boolean) => {
    setSelectedOrders(prev => {
      if (checked) {
        return [...prev, orderId];
      } else {
        return prev.filter(id => id !== orderId);
      }
    });
  }, []);

  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedOrders(filteredAdjustments.map(adj => adj.id));
    } else {
      setSelectedOrders([]);
    }
  }, [filteredAdjustments]);

  const handleIndividualAdjustment = (adjustment: PendingTipAdjustment) => {
    setSelectedOrder(adjustment);
    setShowTipDialog(true);
  };

  const handleBulkTipEntry = () => {
    if (selectedOrders.length === 0) {
      toast('Please select orders to process');
      return;
    }
    
    if (!bulkTipAmount || parseFloat(bulkTipAmount) < 0) {
      toast('Please enter a valid tip amount');
      return;
    }

    const tipAmount = parseFloat(bulkTipAmount);
    
    // Process bulk tip adjustment
    if (onBulkProcess) {
      const tipData = {
        tipAmount,
        adjustedBy: currentStaff.name,
        adjustmentTimestamp: new Date().toISOString(),
        bulkProcessed: true
      };
      
      onBulkProcess(selectedOrders, tipData);
      toast(`Tip adjustments processed for ${selectedOrders.length} orders`);
      
      // Reset selections
      setSelectedOrders([]);
      setBulkTipAmount('');
      setShowBulkEntry(false);
    }
  };

  const estimatedTotalValue = useMemo(() => {
    if (!selectedOrders.length || !bulkTipAmount) return 0;
    const tipAmount = parseFloat(bulkTipAmount) || 0;
    return selectedOrders.reduce((total, orderId) => {
      const order = pendingAdjustments.find(adj => adj.id === orderId);
      return total + (order ? order.authorizationAmount + tipAmount : 0);
    }, 0);
  }, [selectedOrders, bulkTipAmount, pendingAdjustments]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Tip Adjustments</h1>
          <p className="text-muted-foreground">
            Manage pending tip entries for credit card transactions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            <RefreshCw size={16} className="mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-semibold">{filteredAdjustments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-semibold">
                  {filteredAdjustments.filter(adj => adj.priority === 'urgent').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Auth</p>
                <p className="text-2xl font-semibold">
                  ${filteredAdjustments.reduce((sum, adj) => sum + adj.authorizationAmount, 0).toFixed(0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Selected</p>
                <p className="text-2xl font-semibold">{selectedOrders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Bulk Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter size={16} className="mr-2" />
                Priority: {priorityFilter === 'all' ? 'All' : priorityFilter}
                <ChevronDown size={16} className="ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setPriorityFilter('all')}>
                All Priorities
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPriorityFilter('urgent')}>
                Urgent Only
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPriorityFilter('high')}>
                High Priority
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPriorityFilter('normal')}>
                Normal Priority
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {selectedOrders.length > 0 && (
          <div className="flex items-center gap-3">
            <Badge variant="secondary">
              {selectedOrders.length} selected
            </Badge>
            <Button 
              variant="outline" 
              onClick={() => setShowBulkEntry(!showBulkEntry)}
            >
              <Calculator size={16} className="mr-2" />
              Bulk Tip Entry
            </Button>
          </div>
        )}
      </div>

      {/* Bulk Tip Entry */}
      {showBulkEntry && selectedOrders.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator size={20} />
              Bulk Tip Entry ({selectedOrders.length} orders)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Tip Amount per Order</label>
                <div className="relative">
                  <DollarSign size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={bulkTipAmount}
                    onChange={(e) => setBulkTipAmount(e.target.value)}
                    placeholder="0.00"
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Estimated Total</label>
                <p className="text-lg font-semibold">${estimatedTotalValue.toFixed(2)}</p>
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={handleBulkTipEntry} className="flex-1">
                  Process {selectedOrders.length} Orders
                </Button>
                <Button variant="outline" onClick={() => setShowBulkEntry(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Adjustments List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Pending Tip Adjustments</CardTitle>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedOrders.length === filteredAdjustments.length && filteredAdjustments.length > 0}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-sm text-muted-foreground">Select All</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAdjustments.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-medium mb-2">All caught up!</h3>
              <p className="text-muted-foreground">No pending tip adjustments at this time.</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {filteredAdjustments.map((adjustment) => (
                  <div
                    key={adjustment.id}
                    className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                      selectedOrders.includes(adjustment.id) ? 'border-blue-300 bg-blue-50' : 'hover:bg-accent'
                    }`}
                  >
                    <Checkbox
                      checked={selectedOrders.includes(adjustment.id)}
                      onCheckedChange={(checked) => handleSelectOrder(adjustment.id, !!checked)}
                    />

                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{adjustment.orderNumber}</span>
                        <Badge variant={getPriorityColor(adjustment.priority)}>
                          {adjustment.priority}
                        </Badge>
                        {adjustment.hasDiscrepancy && (
                          <Badge variant="destructive">
                            <AlertTriangle size={12} className="mr-1" />
                            Discrepancy
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          {adjustment.customerType === 'dine-in' ? (
                            <>Table {adjustment.tableNumber}</>
                          ) : (
                            <>{adjustment.customer?.name}</>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <User size={12} />
                          {adjustment.staffName}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          {getTimeSincePayment(adjustment.paymentTimestamp)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="font-semibold">
                        ${adjustment.authorizationAmount.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Current tip: ${adjustment.currentTip.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleIndividualAdjustment(adjustment)}
                      >
                        <Eye size={14} className="mr-1" />
                        Adjust
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Tip Adjustment Dialog */}
      <TipAdjustmentDialog
        open={showTipDialog}
        onOpenChange={setShowTipDialog}
        order={selectedOrder}
        onTipAdjustment={onTipAdjustment}
        currentStaff={currentStaff}
      />
    </div>
  );
}