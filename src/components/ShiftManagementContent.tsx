import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft,
  Clock,
  DollarSign,
  Users,
  Calculator,
  CheckCircle,
  XCircle,
  PlayCircle,
  StopCircle,
  FileText,
  Banknote
} from 'lucide-react';

interface ShiftData {
  id: string;
  date: string;
  openedBy: string;
  openedAt: string;
  closedBy?: string;
  closedAt?: string;
  startingCash: number;
  endingCash?: number;
  expectedCash?: number;
  totalSales: number;
  cashSales: number;
  cardSales: number;
  status: 'open' | 'closed';
  notes?: string;
  discrepancy?: number;
}

interface ShiftManagementContentProps {
  onPageChange?: (page: string) => void;
  currentStaff?: any;
}

export function ShiftManagementContent({ onPageChange, currentStaff }: ShiftManagementContentProps) {
  const [shifts, setShifts] = useState<ShiftData[]>([
    {
      id: '1',
      date: '2024-12-13',
      openedBy: 'John Smith',
      openedAt: '09:00 AM',
      closedBy: 'John Smith',
      closedAt: '11:00 PM',
      startingCash: 200.00,
      endingCash: 850.00,
      expectedCash: 845.00,
      totalSales: 2850.00,
      cashSales: 645.00,
      cardSales: 2205.00,
      status: 'closed',
      discrepancy: 5.00,
      notes: 'Busy day, small cash overage likely due to tips'
    },
    {
      id: '2',
      date: '2024-12-14',
      openedBy: 'Sarah Johnson',
      openedAt: '09:15 AM',
      startingCash: 200.00,
      totalSales: 1450.00,
      cashSales: 320.00,
      cardSales: 1130.00,
      status: 'open'
    }
  ]);

  const [isOpenShiftDialogOpen, setIsOpenShiftDialogOpen] = useState(false);
  const [isCloseShiftDialogOpen, setIsCloseShiftDialogOpen] = useState(false);
  const [openShiftForm, setOpenShiftForm] = useState({
    startingCash: 200.00,
    notes: ''
  });
  const [closeShiftForm, setCloseShiftForm] = useState({
    endingCash: 0,
    notes: ''
  });

  const currentShift = shifts.find(shift => shift.status === 'open');
  const hasOpenShift = !!currentShift;

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('more');
    }
  };

  const handleOpenShift = () => {
    if (hasOpenShift) {
      toast('There is already an open shift. Please close the current shift first.');
      return;
    }
    setIsOpenShiftDialogOpen(true);
  };

  const handleCloseShift = () => {
    if (!hasOpenShift) {
      toast('No open shift to close.');
      return;
    }
    setIsCloseShiftDialogOpen(true);
  };

  const handleOpenShiftSubmit = () => {
    const newShift: ShiftData = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      openedBy: currentStaff?.name || 'Unknown',
      openedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      startingCash: openShiftForm.startingCash,
      totalSales: 0,
      cashSales: 0,
      cardSales: 0,
      status: 'open',
      notes: openShiftForm.notes
    };

    setShifts(prev => [newShift, ...prev]);
    setIsOpenShiftDialogOpen(false);
    setOpenShiftForm({ startingCash: 200.00, notes: '' });
    toast('Shift opened successfully');
  };

  const handleCloseShiftSubmit = () => {
    if (!currentShift) return;

    const expectedCash = currentShift.startingCash + currentShift.cashSales;
    const discrepancy = closeShiftForm.endingCash - expectedCash;

    setShifts(prev => prev.map(shift => 
      shift.id === currentShift.id 
        ? {
            ...shift,
            closedBy: currentStaff?.name || 'Unknown',
            closedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            endingCash: closeShiftForm.endingCash,
            expectedCash,
            discrepancy,
            status: 'closed' as const,
            notes: shift.notes ? `${shift.notes}\n\nClosing Notes: ${closeShiftForm.notes}` : closeShiftForm.notes
          }
        : shift
    ));

    setIsCloseShiftDialogOpen(false);
    setCloseShiftForm({ endingCash: 0, notes: '' });
    
    if (Math.abs(discrepancy) > 0.01) {
      toast(`Shift closed with ${discrepancy > 0 ? 'overage' : 'shortage'} of $${Math.abs(discrepancy).toFixed(2)}`);
    } else {
      toast('Shift closed successfully - cash balanced');
    }
  };

  return (
    <div className="flex h-full bg-background">
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Clock className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Shift Management</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Open and close shifts, manage daily cash reconciliation
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Current Shift Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Current Shift Status
                  </span>
                  <Badge 
                    variant={hasOpenShift ? 'default' : 'secondary'}
                    className={hasOpenShift ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                  >
                    {hasOpenShift ? 'Shift Open' : 'No Active Shift'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hasOpenShift && currentShift ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">Opened By</p>
                        <p className="font-medium">{currentShift.openedBy}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">Started At</p>
                        <p className="font-medium">{currentShift.openedAt}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">Starting Cash</p>
                        <p className="font-medium">${currentShift.startingCash.toFixed(2)}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Sales</p>
                        <p className="font-medium">${currentShift.totalSales.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">No Active Shift</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Start a new shift to begin tracking daily operations
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Shift Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PlayCircle className="h-5 w-5 text-green-600" />
                    Open Shift
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start a new shift with opening cash count and notes
                  </p>
                  <Button 
                    onClick={handleOpenShift}
                    disabled={hasOpenShift}
                    className="w-full"
                  >
                    {hasOpenShift ? 'Shift Already Open' : 'Open New Shift'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <StopCircle className="h-5 w-5 text-red-600" />
                    Close Shift
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    End current shift with cash count and reconciliation
                  </p>
                  <Button 
                    onClick={handleCloseShift}
                    disabled={!hasOpenShift}
                    variant={hasOpenShift ? 'default' : 'secondary'}
                    className="w-full"
                  >
                    {hasOpenShift ? 'Close Current Shift' : 'No Open Shift'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Shift History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Shift History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shifts.map((shift) => (
                    <div key={shift.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Badge 
                            variant={shift.status === 'open' ? 'default' : 'secondary'}
                            className={shift.status === 'open' ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                          >
                            {shift.status === 'open' ? 'Open' : 'Closed'}
                          </Badge>
                          <span className="font-medium">{shift.date}</span>
                        </div>
                        {shift.discrepancy && Math.abs(shift.discrepancy) > 0.01 && (
                          <Badge 
                            variant="outline" 
                            className={shift.discrepancy > 0 ? 'border-green-500 text-green-700' : 'border-red-500 text-red-700'}
                          >
                            {shift.discrepancy > 0 ? '+' : ''}${shift.discrepancy.toFixed(2)}
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Opened By</p>
                          <p className="font-medium">{shift.openedBy}</p>
                          <p className="text-xs text-muted-foreground">{shift.openedAt}</p>
                        </div>
                        {shift.closedBy && (
                          <div>
                            <p className="text-muted-foreground">Closed By</p>
                            <p className="font-medium">{shift.closedBy}</p>
                            <p className="text-xs text-muted-foreground">{shift.closedAt}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-muted-foreground">Starting Cash</p>
                          <p className="font-medium">${shift.startingCash.toFixed(2)}</p>
                        </div>
                        {shift.endingCash !== undefined && (
                          <div>
                            <p className="text-muted-foreground">Ending Cash</p>
                            <p className="font-medium">${shift.endingCash.toFixed(2)}</p>
                          </div>
                        )}
                      </div>

                      <Separator className="my-3" />

                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Total Sales</p>
                          <p className="font-medium">${shift.totalSales.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Cash Sales</p>
                          <p className="font-medium">${shift.cashSales.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Card Sales</p>
                          <p className="font-medium">${shift.cardSales.toFixed(2)}</p>
                        </div>
                      </div>

                      {shift.notes && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-sm text-muted-foreground mb-1">Notes</p>
                          <p className="text-sm">{shift.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Open Shift Dialog */}
      <Dialog open={isOpenShiftDialogOpen} onOpenChange={setIsOpenShiftDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-green-600" />
              Open New Shift
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="starting-cash">Starting Cash Amount ($)</Label>
              <Input
                id="starting-cash"
                type="number"
                min="0"
                step="0.01"
                value={openShiftForm.startingCash}
                onChange={(e) => setOpenShiftForm(prev => ({ 
                  ...prev, 
                  startingCash: parseFloat(e.target.value) || 0 
                }))}
                placeholder="200.00"
              />
              <p className="text-xs text-muted-foreground">
                Count cash in register to ensure accuracy
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="opening-notes">Opening Notes (Optional)</Label>
              <Textarea
                id="opening-notes"
                value={openShiftForm.notes}
                onChange={(e) => setOpenShiftForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any notes about opening conditions..."
                rows={3}
              />
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4" />
                <span className="font-medium">Shift Details</span>
              </div>
              <div className="text-sm space-y-1">
                <p><span className="text-muted-foreground">Date:</span> {new Date().toLocaleDateString()}</p>
                <p><span className="text-muted-foreground">Time:</span> {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                <p><span className="text-muted-foreground">Opened by:</span> {currentStaff?.name || 'Unknown'}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsOpenShiftDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleOpenShiftSubmit} className="flex-1">
                Open Shift
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Close Shift Dialog */}
      <Dialog open={isCloseShiftDialogOpen} onOpenChange={setIsCloseShiftDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StopCircle className="h-5 w-5 text-red-600" />
              Close Current Shift
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {currentShift && (
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Calculator className="h-4 w-4" />
                  <span className="font-medium">Expected Cash Count</span>
                </div>
                <div className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Starting Cash:</span> ${currentShift.startingCash.toFixed(2)}</p>
                  <p><span className="text-muted-foreground">Cash Sales:</span> ${currentShift.cashSales.toFixed(2)}</p>
                  <Separator className="my-2" />
                  <p className="font-medium"><span className="text-muted-foreground">Expected Total:</span> ${(currentShift.startingCash + currentShift.cashSales).toFixed(2)}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="ending-cash">Actual Cash Count ($)</Label>
              <Input
                id="ending-cash"
                type="number"
                min="0"
                step="0.01"
                value={closeShiftForm.endingCash || ''}
                onChange={(e) => setCloseShiftForm(prev => ({ 
                  ...prev, 
                  endingCash: parseFloat(e.target.value) || 0 
                }))}
                placeholder="Count all cash in register"
              />
              <p className="text-xs text-muted-foreground">
                Count all bills and coins in the cash drawer
              </p>
            </div>

            {currentShift && closeShiftForm.endingCash > 0 && (
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Banknote className="h-4 w-4" />
                  <span className="font-medium">Cash Reconciliation</span>
                </div>
                <div className="text-sm">
                  <p><span className="text-muted-foreground">Expected:</span> ${(currentShift.startingCash + currentShift.cashSales).toFixed(2)}</p>
                  <p><span className="text-muted-foreground">Actual:</span> ${closeShiftForm.endingCash.toFixed(2)}</p>
                  <Separator className="my-2" />
                  <p className={`font-medium ${
                    Math.abs(closeShiftForm.endingCash - (currentShift.startingCash + currentShift.cashSales)) < 0.01 
                      ? 'text-green-600' 
                      : 'text-orange-600'
                  }`}>
                    <span className="text-muted-foreground">Difference:</span> 
                    {closeShiftForm.endingCash > (currentShift.startingCash + currentShift.cashSales) ? '+' : ''}
                    ${(closeShiftForm.endingCash - (currentShift.startingCash + currentShift.cashSales)).toFixed(2)}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="closing-notes">Closing Notes (Optional)</Label>
              <Textarea
                id="closing-notes"
                value={closeShiftForm.notes}
                onChange={(e) => setCloseShiftForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any notes about the shift or discrepancies..."
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsCloseShiftDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleCloseShiftSubmit} 
                className="flex-1"
                disabled={!closeShiftForm.endingCash}
              >
                Close Shift
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}