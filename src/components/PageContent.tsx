import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import type { Reservation } from '../App';
import { ReservationsContent } from './ReservationsContent';
import { MenuContent } from './MenuContent';
import { TransactionContent } from './TransactionContent';
import { OrderContent } from './OrderContent';
import { TablesContent } from './TablesContent';
import { StaffCicoContent } from './StaffCicoContent';
import { StaffRolesPermissionsContent } from './StaffRolesPermissionsContent';
import { ShiftManagementContent } from './ShiftManagementContent';
import { TaxServiceChargesContent } from './TaxServiceChargesContent';
import { PaymentSettingsContent } from './PaymentSettingsContent';
import { ReportsAnalyticsContent } from './ReportsAnalyticsContent';
import { ReceiptSettingsContent } from './ReceiptSettingsContent';
import { DisplayModesContent } from './DisplayModesContent';
import { HardwareSetupContent } from './HardwareSetupContent';
import { BackupSyncContent } from './BackupSyncContent';
import { SystemInfoSupportContent } from './SystemInfoSupportContent';
import { MyRestaurantContent } from './MyRestaurantContent';
import { TipAdjustmentManagement } from './TipAdjustmentManagement';
import { SettingsContent } from './SettingsContent';
import { 
  CreditCard, 
  CheckCircle,
  XCircle,
  DollarSign,
  Users,
  BarChart3,
  Receipt,
  Building2,
  Globe,
  Monitor,
  Cloud,
  HardDrive,
  HelpCircle,
  Shield,
  Clock,
  Badge
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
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



interface PageContentProps {
  page: string;
  currentStaff?: StaffMember;
  onPageChange?: (page: string) => void;
  onDineInOrder?: (table: TableInfo, orderToModify?: Order) => void;
  orders?: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  tables?: Table[];
  onUpdateTable?: (tableId: string, updates: Partial<Table>) => void;
  staffMembers?: StaffMember[];
  onPaymentProcess?: (orderId: string, paymentData: any) => void;
  onTipAdjustment?: (orderId: string, tipData: any) => void;
  onBulkTipProcess?: (orderIds: string[], tipData: any) => void;
  onSplitOrdersCreate?: (originalOrderId: string, splitOrders: any[]) => void;
  reservations?: Reservation[];
  onAddReservation?: (reservation: Omit<Reservation, 'id' | 'createdAt'>) => string;
  onUpdateReservation?: (reservationId: string, updates: Partial<Reservation>) => void;
  onDeleteReservation?: (reservationId: string) => void;
  onAddOrder?: () => void;
  onModifyDineInOrder?: (order: Order) => void;
  onModifyToGoOrder?: (order: Order) => void;
  onModifyDeliveryOrder?: (order: Order) => void;
  currentMode?: 'front' | 'table' | 'custom';
  onModeChange?: (mode: 'front' | 'table' | 'custom') => void;
}

export const PageContent = React.memo(function PageContent({ 
  page, 
  currentStaff, 
  onPageChange, 
  onDineInOrder, 
  orders = [], 
  onUpdateOrderStatus, 
  tables = [], 
  onUpdateTable, 
  staffMembers = [], 
  onPaymentProcess, 
  onTipAdjustment, 
  onBulkTipProcess, 
  onSplitOrdersCreate, 
  reservations = [], 
  onAddReservation, 
  onUpdateReservation, 
  onDeleteReservation, 
  onAddOrder,
  onModifyDineInOrder,
  onModifyToGoOrder,
  onModifyDeliveryOrder,
  currentMode,
  onModeChange
}: PageContentProps) {
  const renderOrdersPage = () => {
    if (!currentStaff) {
      return (
        <div className="flex-1 p-8">
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please log in to access order management.</p>
          </div>
        </div>
      );
    }
    return (
      <OrderContent 
        currentStaff={currentStaff} 
        orders={orders} 
        onUpdateOrderStatus={onUpdateOrderStatus} 
        onPaymentProcess={onPaymentProcess} 
        onTipAdjustment={onTipAdjustment} 
        onBulkTipProcess={onBulkTipProcess} 
        onSplitOrdersCreate={onSplitOrdersCreate} 
        onAddOrder={onAddOrder}
        onModifyDineInOrder={onModifyDineInOrder}
        onModifyToGoOrder={onModifyToGoOrder}
        onModifyDeliveryOrder={onModifyDeliveryOrder}
        tables={tables}
        onUpdateTable={onUpdateTable}
      />
    );
  };

  const renderMenuPage = () => {
    if (!currentStaff) {
      return (
        <div className="flex-1 p-8">
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please log in to access the menu management system.</p>
          </div>
        </div>
      );
    }
    return <MenuContent currentStaff={currentStaff} />;
  };

  const renderTransactionsPage = () => {
    if (!currentStaff) {
      return (
        <div className="flex-1 p-8">
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please log in to access transaction management.</p>
          </div>
        </div>
      );
    }
    return <TransactionContent currentStaff={currentStaff} orders={orders} staffMembers={staffMembers} />;
  };

  const renderTipAdjustmentsPage = () => {
    if (!currentStaff) {
      return (
        <div className="flex-1 p-8">
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please log in to access tip adjustments.</p>
          </div>
        </div>
      );
    }

    // Filter orders that are pending tip adjustment
    const pendingTipAdjustments = orders
      .filter(order => order.paymentStatus === 'pending-tip')
      .map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        tableNumber: order.tableNumber,
        customer: order.customer,
        customerType: order.customerType,
        subtotal: order.subtotal,
        tax: order.tax,
        discount: order.discount,
        authorizationAmount: order.authorizationAmount || (order.subtotal + order.tax - order.discount),
        currentTip: order.tip,
        staffId: order.staffId,
        staffName: order.staffName,
        createdAt: order.createdAt,
        paymentTimestamp: order.paymentTimestamp || order.createdAt,
        priority: 'normal' as const,
        hasDiscrepancy: order.tipAdjustmentData?.discrepancyFlag || false,
        lastUpdated: order.tipAdjustmentData?.adjustmentTimestamp || order.createdAt
      }));

    return (
      <TipAdjustmentManagement
        currentStaff={currentStaff}
        pendingAdjustments={pendingTipAdjustments}
        onTipAdjustment={onTipAdjustment!}
        onBulkProcess={onBulkTipProcess}
      />
    );
  };

  const renderMorePage = () => {
    if (!currentStaff) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please log in to access settings.</p>
          </div>
        </div>
      );
    }
    return <SettingsContent currentStaff={currentStaff} onPageChange={onPageChange} />;
  };

  const renderReservationsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access reservations.</p>
        </div>
      );
    }
    return (
      <ReservationsContent 
        reservations={reservations}
        onAddReservation={onAddReservation}
        onUpdateReservation={onUpdateReservation}
        onDeleteReservation={onDeleteReservation}
        currentStaff={currentStaff}
      />
    );
  };

  const renderTablePage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access table management.</p>
        </div>
      );
    }
    return <TablesContent currentStaff={currentStaff} onDineInOrder={onDineInOrder} tables={tables} onUpdateTable={onUpdateTable} orders={orders} onPaymentProcess={onPaymentProcess} />;
  };

  const renderSystemInfoSupportPage = () => (
    <SystemInfoSupportContent onPageChange={onPageChange} />
  );

  const renderStaffCicoPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access staff time tracking.</p>
        </div>
      );
    }
    return <StaffCicoContent staffMembers={staffMembers} currentStaff={currentStaff} />;
  };

  const renderStaffRolesPermissionsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access staff roles and permissions.</p>
        </div>
      );
    }
    return <StaffRolesPermissionsContent onPageChange={onPageChange} />;
  };

  const renderPaymentSettingsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access payment settings.</p>
        </div>
      );
    }
    return <PaymentSettingsContent />;
  };

  const renderReportsAnalyticsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access reports and analytics.</p>
        </div>
      );
    }
    return <ReportsAnalyticsContent staffMembers={staffMembers} currentStaff={currentStaff} />;
  };

  const renderReceiptSettingsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access receipt settings.</p>
        </div>
      );
    }
    return <ReceiptSettingsContent />;
  };

  const renderDisplayModesPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access display and language settings.</p>
        </div>
      );
    }
    return <DisplayModesContent onPageChange={onPageChange} currentMode={currentMode} onModeChange={onModeChange} />;
  };

  const renderHardwareSetupPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access hardware setup.</p>
        </div>
      );
    }
    return <HardwareSetupContent onPageChange={onPageChange} />;
  };

  const renderBackupSyncPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access backup and sync settings.</p>
        </div>
      );
    }
    return <BackupSyncContent onPageChange={onPageChange} />;
  };

  const renderMyRestaurantPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access restaurant settings.</p>
        </div>
      );
    }
    return <MyRestaurantContent onClose={() => onPageChange?.('more')} />;
  };

  const renderShiftManagementPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access shift management.</p>
        </div>
      );
    }
    return <ShiftManagementContent onPageChange={onPageChange} currentStaff={currentStaff} />;
  };

  const renderDiscountsPromotionsPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access discounts and promotions.</p>
        </div>
      );
    }
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold mb-2">Discounts & Promotions</h2>
        <p className="text-muted-foreground">Coming Soon - Configure discount codes and promotional offers</p>
      </div>
    );
  };

  const renderTaxServiceChargesPage = () => {
    if (!currentStaff) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access tax and service charge settings.</p>
        </div>
      );
    }
    return <TaxServiceChargesContent onPageChange={onPageChange} />;
  };

  const pageContent = {
    orders: renderOrdersPage,
    menu: renderMenuPage,
    transactions: renderTransactionsPage,
    'tip-adjustments': renderTipAdjustmentsPage,
    more: renderMorePage,
    reservations: renderReservationsPage,
    table: renderTablePage,
    'staff-cico': renderStaffCicoPage,
    'staff-roles-permissions': renderStaffRolesPermissionsPage,
    'shift-management': renderShiftManagementPage,
    'discounts-promotions': renderDiscountsPromotionsPage,
    'tax-service-charges': renderTaxServiceChargesPage,
    'payment-settings': renderPaymentSettingsPage,
    'reports-analytics': renderReportsAnalyticsPage,
    'receipt-settings': renderReceiptSettingsPage,
    'display-modes': renderDisplayModesPage,
    'hardware-setup': renderHardwareSetupPage,
    'system-backup': renderBackupSyncPage,
    'system-info-support': renderSystemInfoSupportPage,
    'my-restaurant': renderMyRestaurantPage
  };

  const content = pageContent[page as keyof typeof pageContent];

  return (
    <div className="flex-1 p-8">
      {content ? content() : (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Page Not Found</h2>
          <p className="text-muted-foreground">The requested page could not be found.</p>
        </div>
      )}
    </div>
  );
});