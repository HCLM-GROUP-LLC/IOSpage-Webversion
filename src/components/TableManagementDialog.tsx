// This component has been deprecated and replaced by TableDetailDialog
// Keeping for backward compatibility, but TableDetailDialog should be used instead

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Info } from 'lucide-react';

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
}

interface TableManagementDialogProps {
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
}

export function TableManagementDialog({
  open,
  onOpenChange,
}: TableManagementDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Legacy Table Management
            <Badge variant="outline" className="ml-2">
              Deprecated
            </Badge>
          </DialogTitle>
          <DialogDescription>
            This component has been replaced by the new comprehensive TableDetailDialog.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              This dialog has been superseded by the new TableDetailDialog which provides comprehensive table management features including order management, table transfers, and detailed operations.
            </AlertDescription>
          </Alert>
          
          <Button onClick={() => onOpenChange(false)} className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}