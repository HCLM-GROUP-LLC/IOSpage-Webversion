import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { TableDetailDialog } from './TableDetailDialog';
import { 
  Users, 
  MapPin,
  Clock,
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
}

interface TableInfo {
  number: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  currentGuests?: number;
  server?: string;
}

interface Order {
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

interface TablesContentProps {
  currentStaff: {
    id: string;
    name: string;
    role: string;
    pin: string;
  };
  onDineInOrder?: (table: TableInfo, orderToModify?: Order) => void;
  tables?: Table[];
  onUpdateTable?: (tableId: string, updates: Partial<Table>) => void;
  orders?: Order[];
  onPaymentProcess?: (orderId: string, paymentData: any) => void;
}

export function TablesContent({ currentStaff, onDineInOrder, tables: propTables = [], onUpdateTable, orders = [], onPaymentProcess }: TablesContentProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [tableDetailOpen, setTableDetailOpen] = useState(false);

  const [currentFloor, setCurrentFloor] = useState('Main Floor');

  // Use tables from props, they are already synchronized with orders in App.tsx
  const tables = propTables;

  const floors = ['Main Floor', 'Upper Floor', 'Patio'];
  const sections = ['A', 'B', 'C'];

  const getTableStatusColor = (status: Table['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 border-green-300 hover:bg-green-200 dark:bg-green-900/30 dark:border-green-700/50 dark:hover:bg-green-800/40';
      case 'occupied':
        return 'bg-red-100 border-red-300 hover:bg-red-200 dark:bg-red-900/30 dark:border-red-700/50 dark:hover:bg-red-800/40';
      case 'needs-cleaning':
        return 'bg-gray-100 border-gray-300 hover:bg-gray-200 dark:bg-gray-800/50 dark:border-gray-600/50 dark:hover:bg-gray-700/60';
      default:
        return 'bg-gray-50 border-gray-200 dark:bg-gray-800/30 dark:border-gray-600/30';
    }
  };

  const getStatusBadgeVariant = (status: Table['status']) => {
    switch (status) {
      case 'available':
        return 'default';
      case 'occupied':
        return 'destructive';
      case 'needs-cleaning':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusBadgeClasses = (status: Table['status']) => {
    switch (status) {
      case 'available':
        return 'text-xs bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300';
      case 'occupied':
        return 'text-xs bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300';
      case 'needs-cleaning':
        return 'text-xs bg-gray-100 text-gray-800 dark:bg-gray-700/60 dark:text-gray-300';
      default:
        return 'text-xs';
    }
  };

  const formatOccupiedTime = (time: Date) => {
    const minutes = Math.floor((Date.now() - time.getTime()) / 60000);
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    setTableDetailOpen(true);
  };



  const handleTableUpdate = (tableId: string, updates: Partial<Table>) => {
    if (onUpdateTable) {
      onUpdateTable(tableId, updates);
    }
  };

  const getAvailableTablesCount = () => tables.filter(t => t.status === 'available').length;
  const getOccupiedTablesCount = () => tables.filter(t => t.status === 'occupied').length;
  const getCleaningTablesCount = () => tables.filter(t => t.status === 'needs-cleaning').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Tables</h1>
          <p className="text-muted-foreground">Manage table assignments and guest seating</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="bg-green-100 text-green-800">
              {getAvailableTablesCount()} Available
            </Badge>
            <Badge variant="destructive">
              {getOccupiedTablesCount()} Occupied
            </Badge>
            <Badge variant="secondary">
              {getCleaningTablesCount()} Cleaning
            </Badge>
          </div>
          

        </div>
      </div>

      {/* Floor Selection */}
      <div className="flex items-center gap-2">
        <Label>Current Floor:</Label>
        <div className="flex gap-2">
          {floors.map(floor => (
            <Button
              key={floor}
              variant={currentFloor === floor ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentFloor(floor)}
            >
              {floor}
            </Button>
          ))}
        </div>
      </div>

      {/* Tables Grid by Section */}
      <div className="space-y-6">
        {sections.map(section => {
          const sectionTables = tables.filter(table => table.section === section);
          return (
            <div key={section} className="space-y-3">
              <h3 className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Section {section}
              </h3>
              
              <div className="grid grid-cols-4 gap-4">
                {sectionTables.map(table => (
                  <Card
                    key={table.id}
                    className={`cursor-pointer transition-all duration-200 min-h-[120px] ${getTableStatusColor(table.status)}`}
                    onClick={() => handleTableClick(table)}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Table {table.number}</span>
                        <Badge variant="outline" className={getStatusBadgeClasses(table.status)}>
                          {table.status === 'available' && 'Available'}
                          {table.status === 'occupied' && 'Occupied'}
                          {table.status === 'needs-cleaning' && 'Cleaning'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {table.guests ? `${table.guests}/${table.maxCapacity}` : `0/${table.maxCapacity}`}
                      </div>
                      
                      {table.status === 'occupied' && (
                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {table.occupiedTime && formatOccupiedTime(table.occupiedTime)}
                          </div>
                          {table.totalAmount && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              ${table.totalAmount.toFixed(2)}
                            </div>
                          )}
                          {table.serverName && (
                            <div className="text-xs">Server: {table.serverName}</div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>



      {/* Table Detail Dialog */}
      <TableDetailDialog
        open={tableDetailOpen}
        onOpenChange={setTableDetailOpen}
        table={selectedTable}
        onTableUpdate={handleTableUpdate}
        currentStaff={currentStaff}
        availableTables={tables}
        onDineInOrder={onDineInOrder}
        orders={orders}
        onPaymentProcess={onPaymentProcess}
      />
    </div>
  );
}