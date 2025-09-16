import { useState, useCallback, useMemo, useEffect } from 'react';
import { NavigationSidebar } from './components/NavigationSidebar';
import { DashboardContent } from './components/DashboardContent';
import { PageContent } from './components/PageContent';
import { StaffAuthDialog, StaffMember } from './components/StaffAuthDialog';
import { ModeSettingsDialog } from './components/ModeSettingsDialog';
import { ToGoCustomerDialog } from './components/ToGoCustomerDialog';
import { DeliveryCustomerDialog } from './components/DeliveryCustomerDialog';
import { ToGoOrderingMenu } from './components/ToGoOrderingMenu';
import { DeliveryOrderingMenu } from './components/DeliveryOrderingMenu';
import { DineInOrderingMenu } from './components/DineInOrderingMenu';
import { LoginSelection } from './components/LoginSelection';
import { DeviceCodeLogin } from './components/DeviceCodeLogin';
import { LoginError } from './components/LoginError';
import { AuthNavigation } from './components/AuthNavigation';
import { AuthHeader } from './components/AuthHeader';
import { PermissionPage } from './components/PermissionPage';
import { ReminderPage } from './components/ReminderPage';
import { WelcomePage } from './components/WelcomePage';
import { Button } from './components/ui/button';
import { MenuItem } from './data/menuData';
import { toast } from 'sonner@2.0.3';

interface ToGoCustomer {
  name: string;
  phone: string;
  notes?: string;
  estimatedPickupTime?: string;
}

interface DeliveryCustomer {
  name: string;
  phone: string;
  address: string;
  notes?: string;
  estimatedDeliveryTime?: string;
}

interface TableInfo {
  id: string;
  number: string;
  maxCapacity: number;
  status: 'available' | 'occupied' | 'needs-cleaning';
  guests?: number;
  serverName?: string;
  section: string;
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

export interface ItemCustomization {
  extras: string[];
  removals: string[];
  notes: string;
}

export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  customizations?: ItemCustomization;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  tableNumber?: string;
  customer?: ToGoCustomer | DeliveryCustomer;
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
  authorizationAmount?: number; // Amount authorized on card (before tip)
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

export interface Reservation {
  id: string;
  guestName: string;
  phone: string;
  email?: string;
  partySize: number;
  date: Date;
  time: string;
  tableNumber?: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  createdAt: Date;
}

// Sample data - moved outside component to prevent recreation on re-renders
const INITIAL_ORDERS: Order[] = [];

const INITIAL_TABLES: Table[] = [
  { id: '1', number: '1', status: 'available', maxCapacity: 4, section: 'A' },
  { id: '2', number: '2', status: 'available', maxCapacity: 2, section: 'A' },
  { id: '3', number: '3', status: 'available', maxCapacity: 6, section: 'A' },
  { id: '4', number: '4', status: 'needs-cleaning', maxCapacity: 4, section: 'A' },
  { id: '5', number: '5', status: 'available', maxCapacity: 4, section: 'B' },
  { id: '6', number: '6', status: 'available', maxCapacity: 2, section: 'B' },
  { id: '7', number: '7', status: 'available', maxCapacity: 8, section: 'B' },
  { id: '8', number: '8', status: 'available', maxCapacity: 6, section: 'B' },
  { id: '9', number: '9', status: 'available', maxCapacity: 4, section: 'C' },
  { id: '10', number: '10', status: 'needs-cleaning', maxCapacity: 2, section: 'C' },
  { id: '11', number: '11', status: 'available', maxCapacity: 4, section: 'C' },
  { id: '12', number: '12', status: 'available', maxCapacity: 6, section: 'C' },
];

const INITIAL_STAFF: StaffMember[] = [
  { id: '1', name: 'John Smith', role: 'Manager', pin: '0000', isClockedIn: false },
  { id: '2', name: 'Sarah Johnson', role: 'Server', pin: '0001', isClockedIn: false },
  { id: '3', name: 'Mike Chen', role: 'Cashier', pin: '0002', isClockedIn: false },
  { id: '4', name: 'Emma Davis', role: 'Server', pin: '0003', isClockedIn: false },
];

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: '1',
    guestName: 'John Smith',
    phone: '(555) 123-4567',
    email: 'john@example.com',
    partySize: 4,
    date: new Date('2024-12-13T19:00:00.000Z'),
    time: '19:00',
    tableNumber: '12',
    status: 'confirmed',
    notes: 'Anniversary dinner',
    createdAt: new Date('2024-12-13T08:00:00.000Z')
  },
  {
    id: '2',
    guestName: 'Sarah Johnson',
    phone: '(555) 987-6543',
    partySize: 2,
    date: new Date('2024-12-13T20:30:00.000Z'),
    time: '20:30',
    status: 'confirmed',
    createdAt: new Date('2024-12-13T08:00:00.000Z')
  },
  {
    id: '3',
    guestName: 'Mike Chen',
    phone: '(555) 456-7890',
    email: 'mike.chen@email.com',
    partySize: 6,
    date: new Date('2024-12-13T18:00:00.000Z'),
    time: '18:00',
    tableNumber: '8',
    status: 'confirmed',
    notes: 'Business dinner',
    createdAt: new Date('2024-12-13T08:00:00.000Z')
  },
  {
    id: '4',
    guestName: 'Emma Davis',
    phone: '(555) 234-5678',
    partySize: 3,
    date: new Date('2024-12-13T15:30:00.000Z'),
    time: '17:30',
    status: 'completed',
    tableNumber: '5',
    createdAt: new Date('2024-12-13T08:00:00.000Z')
  },
  {
    id: '5',
    guestName: 'Robert Wilson',
    phone: '(555) 345-6789',
    partySize: 8,
    date: new Date('2024-12-13T14:00:00.000Z'),
    time: '16:00',
    status: 'completed',
    tableNumber: '15',
    notes: 'Birthday celebration',
    createdAt: new Date('2024-12-13T08:00:00.000Z')
  }
];

export default function App() {
  // Device Authentication State
  const [deviceBindingState, setDeviceBindingState] = useState<'selection' | 'code-entry' | 'error' | 'success'>('selection');
  const [deviceBindingError, setDeviceBindingError] = useState<string>('');
  const [isDeviceBound, setIsDeviceBound] = useState(false);
  
  // Onboarding State
  const [isFirstLogin, setIsFirstLogin] = useState(true); // In real app, check from localStorage/API
  const [onboardingState, setOnboardingState] = useState<'permissions' | 'checklist' | 'welcome' | 'complete'>('permissions');
  const [currentPermission, setCurrentPermission] = useState(0);
  const [userRole, setUserRole] = useState<'admin' | 'staff'>('admin'); // Will be determined during staff auth
  
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentMode, setCurrentMode] = useState<'front' | 'table' | 'custom'>('front');
  const [staffAuthOpen, setStaffAuthOpen] = useState(false); // Will be opened after device binding
  const [modeSettingsOpen, setModeSettingsOpen] = useState(false);
  const [toGoCustomerDialogOpen, setToGoCustomerDialogOpen] = useState(false);
  const [deliveryCustomerDialogOpen, setDeliveryCustomerDialogOpen] = useState(false);
  const [toGoCustomer, setToGoCustomer] = useState<ToGoCustomer | null>(null);
  const [deliveryCustomer, setDeliveryCustomer] = useState<DeliveryCustomer | null>(null);
  const [showToGoMenu, setShowToGoMenu] = useState(false);
  const [showDeliveryMenu, setShowDeliveryMenu] = useState(false);
  const [showDineInMenu, setShowDineInMenu] = useState(false);
  const [selectedTable, setSelectedTable] = useState<TableInfo | null>(null);
  const [modifyingOrder, setModifyingOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [tables, setTables] = useState<Table[]>(INITIAL_TABLES);
  
  // Staff Management with Clock In/Out
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF);
  const [currentStaff, setCurrentStaff] = useState<StaffMember | null>(null);
  
  // Reservations state management
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);

  // Handle staff auth state
  useEffect(() => {
    if (currentStaff && staffAuthOpen) {
      setStaffAuthOpen(false);
    }
  }, [currentStaff, staffAuthOpen]);

  // Check if onboarding has been completed before
  useEffect(() => {
    const onboardingComplete = localStorage.getItem('simpal_onboarding_complete');
    if (onboardingComplete === 'true') {
      setIsFirstLogin(false);
    }
  }, []);

  // Device authentication handlers
  const handleDeviceSignIn = useCallback(() => {
    setDeviceBindingState('code-entry');
    setDeviceBindingError('');
  }, []);

  const handleDeviceRegister = useCallback(() => {
    // In a real implementation, this would redirect to web dashboard
    window.open('/dashboard/register', '_blank');
    toast('Please complete registration in the web dashboard, then return to sign in.');
  }, []);

  const handleDeviceCodeSubmit = useCallback(async (code: string) => {
    try {
      // Simulate device binding API call
      // In a real implementation, you would call your device binding API
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
      
      // For demo purposes, accept any code that's 6+ characters
      if (code.length >= 6) {
        setDeviceBindingState('success'); // Show success page first
        toast('Device successfully bound to SIMPAL POS account!');
      } else {
        throw new Error('Invalid device code format');
      }
    } catch (error) {
      setDeviceBindingError('Invalid or expired device code. Please try again.');
      setDeviceBindingState('error');
    }
  }, []);

  const handleDeviceBindingBack = useCallback(() => {
    setDeviceBindingState('selection');
    setDeviceBindingError('');
  }, []);

  const handleDeviceBindingRetry = useCallback(() => {
    setDeviceBindingState('code-entry');
    setDeviceBindingError('');
  }, []);

  const handleAuthNavHome = useCallback(() => {
    setDeviceBindingState('selection');
    setDeviceBindingError('');
  }, []);

  const handleDeviceBindingNextStep = useCallback(() => {
    setIsDeviceBound(true);
    // If first login, start onboarding; otherwise go to staff login
    if (isFirstLogin) {
      setOnboardingState('permissions');
      setCurrentPermission(0);
    } else {
      setStaffAuthOpen(true);
    }
  }, [isFirstLogin]);

  // Onboarding handlers
  const handlePermissionComplete = useCallback(() => {
    if (currentPermission < 3) { // 0-3 = 4 permissions total
      setCurrentPermission(prev => prev + 1);
    } else {
      setOnboardingState('checklist');
    }
  }, [currentPermission]);



  const handleSkipAllReminders = useCallback(() => {
    setOnboardingState('welcome');
  }, []);

  const handleCompleteChecklist = useCallback(() => {
    setOnboardingState('welcome');
  }, []);

  const handleCompleteOnboarding = useCallback(() => {
    setIsFirstLogin(false);
    setOnboardingState('complete');
    setStaffAuthOpen(true);
    // In a real app, save to localStorage that onboarding is complete
    localStorage.setItem('simpal_onboarding_complete', 'true');
  }, []);

  const handlePageChange = useCallback((page: string) => {
    // Clear any active ordering menus when navigating
    setShowDineInMenu(false);
    setShowToGoMenu(false);
    setShowDeliveryMenu(false);
    setSelectedTable(null);
    setToGoCustomer(null);
    setDeliveryCustomer(null);
    setCurrentPage(page);
  }, []);

  const handleStaffLogout = useCallback(() => {
    setCurrentStaff(null);
    setCurrentPage('dashboard');
    setShowToGoMenu(false);
    setShowDeliveryMenu(false);
    setShowDineInMenu(false);
    setSelectedTable(null);
    setToGoCustomer(null);
    setDeliveryCustomer(null);
    setStaffAuthOpen(true);
  }, []);

  const handleStaffAction = useCallback((staff: StaffMember, action: 'login' | 'clockin' | 'clockout') => {
    const now = new Date();
    
    if (action === 'login') {
      toast(`Welcome back, ${staff.name}!`);
      setCurrentStaff(staff);
      // Set user role based on staff role for any remaining onboarding
      setUserRole(staff.role === 'Manager' ? 'admin' : 'staff');
      return;
    }
    
    setStaffMembers(prevStaff => {
      return prevStaff.map(s => {
        if (s.id === staff.id) {
          switch (action) {
            case 'clockin':
              toast(`${staff.name} clocked in`);
              const clockedInStaff = {
                ...s,
                isClockedIn: true,
                clockInTime: now
              };
              setCurrentStaff(clockedInStaff);
              return clockedInStaff;
            case 'clockout':
              const hoursWorked = s.clockInTime ? 
                ((now.getTime() - s.clockInTime.getTime()) / (1000 * 60 * 60)).toFixed(1) : '0';
              toast(`${staff.name} clocked out (${hoursWorked} hours worked)`);
              const clockedOutStaff = {
                ...s,
                isClockedIn: false,
                clockInTime: undefined,
                totalHoursToday: (s.totalHoursToday || 0) + parseFloat(hoursWorked)
              };
              setCurrentStaff(clockedOutStaff);
              return clockedOutStaff;
            default:
              return s;
          }
        }
        return s;
      });
    });
  }, []);

  const handleModeAction = useCallback((action: string) => {
    // Clear any active ordering menus when using mode actions
    setShowDineInMenu(false);
    setShowToGoMenu(false);
    setShowDeliveryMenu(false);
    setSelectedTable(null);
    setToGoCustomer(null);
    setDeliveryCustomer(null);
    
    switch (action) {
      case 'settings':
        setModeSettingsOpen(true);
        break;
      case 'dine-in':
        // In Table Mode, dine-in stays on dashboard (which shows Tables UI)
        // In Front Mode, dine-in navigates to table page
        if (currentMode === 'table') {
          toast('Opening Dine-In...');
        } else {
          toast('Opening Dine-In...');
          setCurrentPage('table');
        }
        break;
      case 'to-go':
        setToGoCustomerDialogOpen(true);
        break;
      case 'delivery':
        setDeliveryCustomerDialogOpen(true);
        break;
      case 'reservations':
        toast('Opening Reservations...');
        setCurrentPage('reservations');
        break;
      case 'configure-custom':
        toast('Custom mode configuration coming soon...');
        break;
      default:
        if (action.startsWith('table-')) {
          const tableNumber = action.split('-')[1];
          // In Table Mode, table selection stays on dashboard (which shows Tables UI)
          // In other modes, navigate to table page
          if (currentMode === 'table') {
            toast(`Selected Table ${tableNumber}`);
          } else {
            toast(`Selected Table ${tableNumber} - Redirecting to Tables page`);
            setCurrentPage('table');
          }
        }
    }
  }, [currentMode]);

  const handleModeChange = useCallback((mode: 'front' | 'table' | 'custom') => {
    setCurrentMode(mode);
    toast(`Switched to ${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode`);
    
    // Clear any active ordering menus when switching modes
    setShowDineInMenu(false);
    setShowToGoMenu(false);
    setShowDeliveryMenu(false);
    setSelectedTable(null);
    setToGoCustomer(null);
    setDeliveryCustomer(null);
    
    // Always return to dashboard when switching modes - the mode will determine the UI
    setCurrentPage('dashboard');
  }, []);

  const handleToGoCustomerSubmit = useCallback((customer: ToGoCustomer) => {
    setToGoCustomer(customer);
    setToGoCustomerDialogOpen(false);
    setShowToGoMenu(true);
    // Keep currentPage as 'dashboard' since to-go starts from dashboard
  }, []);

  const handleToGoMenuBack = useCallback(() => {
    setShowToGoMenu(false);
    setToGoCustomer(null);
    setCurrentPage('dashboard');
  }, []);

  const handleToGoOrderComplete = useCallback(() => {
    setShowToGoMenu(false);
    setToGoCustomer(null);
    setCurrentPage('dashboard');
    toast('To-Go order completed successfully!');
  }, []);

  const handleDeliveryCustomerSubmit = useCallback((customer: DeliveryCustomer) => {
    setDeliveryCustomer(customer);
    setDeliveryCustomerDialogOpen(false);
    setShowDeliveryMenu(true);
    // Keep currentPage as 'dashboard' since delivery starts from dashboard
  }, []);

  const handleDeliveryMenuBack = useCallback(() => {
    setShowDeliveryMenu(false);
    setDeliveryCustomer(null);
    setCurrentPage('dashboard');
  }, []);

  const handleDeliveryOrderComplete = useCallback(() => {
    setShowDeliveryMenu(false);
    setDeliveryCustomer(null);
    setCurrentPage('dashboard');
    toast('Delivery order completed successfully!');
  }, []);

  const handleDineInOrder = useCallback((table: TableInfo, orderToModify?: Order) => {
    setSelectedTable(table);
    setModifyingOrder(orderToModify || null);
    setShowDineInMenu(true);
    // Keep currentPage as 'table' to show table navigation as active
  }, []);

  const handleDineInMenuBack = useCallback(() => {
    setShowDineInMenu(false);
    setSelectedTable(null);
    setModifyingOrder(null);
    setCurrentPage('table');
  }, []);

  const handleDineInOrderComplete = useCallback(() => {
    setShowDineInMenu(false);
    setSelectedTable(null);
    setModifyingOrder(null);
    setCurrentPage('dashboard');
    toast(modifyingOrder ? 'Order modified successfully!' : 'Dine-in order completed successfully!');
  }, [modifyingOrder]);

  const addOrder = useCallback((newOrder: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => {
    setOrders(prevOrders => {
      // CRITICAL: Only allow order combining for dine-in orders
      // To-Go and Delivery orders should ALWAYS create separate orders for each use
      let existingOrder = null;
      
      if (newOrder.customerType === 'dine-in') {
        // Only check for existing orders for dine-in orders
        existingOrder = prevOrders.find(order => 
          order.status === 'preparing' && 
          order.paymentStatus !== 'paid' && // Don't combine with paid orders - they are finalized
          order.customerType === 'dine-in' &&
          order.tableNumber === newOrder.tableNumber
        );
      }
      // For to-go and delivery orders, existingOrder remains null, so we always create new orders

      if (existingOrder) {
        // Update existing dine-in order by adding new items
        return prevOrders.map(order => {
          if (order.id === existingOrder.id) {
            const combinedItems = [...order.items, ...newOrder.items];
            const newSubtotal = order.subtotal + newOrder.subtotal;
            const newDeliveryFee = newOrder.deliveryFee || order.deliveryFee || 0;
            const newTax = order.tax + newOrder.tax;
            return {
              ...order,
              items: combinedItems,
              subtotal: newSubtotal,
              tax: newTax,
              deliveryFee: newDeliveryFee,
              total: newSubtotal + newTax + newDeliveryFee,
              orderNotes: newOrder.orderNotes || order.orderNotes
            };
          }
          return order;
        });
      } else {
        // Create new order (always for to-go/delivery, or new dine-in order)
        const timestamp = Date.now();
        const order: Order = {
          ...newOrder,
          id: `order-${timestamp}`,
          orderNumber: `ORD-${timestamp.toString().slice(-6)}`,
          createdAt: new Date().toLocaleString(),
          deliveryFee: newOrder.deliveryFee || 0
        };
        
        // Update table status if it's a dine-in order
        if (order.customerType === 'dine-in' && order.tableNumber) {
          setTables(prevTables => 
            prevTables.map(table => {
              if (table.number === order.tableNumber) {
                return {
                  ...table,
                  status: 'occupied' as const,
                  orderId: order.orderNumber,
                  serverName: order.staffName,
                  occupiedTime: table.occupiedTime || new Date(),
                  totalAmount: order.total,
                  guests: table.guests || 2
                };
              }
              return table;
            })
          );
        }
        
        return [order, ...prevOrders];
      }
    });
    
    const timestamp = Date.now();
    return `ORD-${timestamp.toString().slice(-6)}`;
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: Order['status']) => {
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(order => 
        order.id === orderId ? { ...order, status } : order
      );
      
      // Handle table status update for dine-in orders
      const updatedOrder = updatedOrders.find(order => order.id === orderId);
      if (updatedOrder && updatedOrder.customerType === 'dine-in' && 
          (status === 'delivered' || status === 'cancelled')) {
        
        setTables(prevTables => 
          prevTables.map(table => 
            table.orderId === updatedOrder.orderNumber ? {
              ...table,
              status: 'needs-cleaning' as const,
              orderId: undefined,
              serverName: undefined,
              occupiedTime: undefined,
              totalAmount: undefined
            } : table
          )
        );
      }
      
      return updatedOrders;
    });
  }, []);

  const updateTable = useCallback((tableId: string, updates: Partial<Table>) => {
    setTables(prevTables => 
      prevTables.map(table => 
        table.id === tableId ? { ...table, ...updates } : table
      )
    );
  }, []);

  // Payment processing functions
  const handlePaymentProcess = useCallback((orderId: string, paymentData: any) => {
    let orderToUpdate: Order | null = null;
    
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(order => {
        if (order.id === orderId) {
          const updatedOrder = {
            ...order,
            paymentMethod: paymentData.method,
            paymentTimestamp: paymentData.timestamp,
            authorizationAmount: paymentData.authorizationAmount,
            // Set correct payment status based on payment method
            paymentStatus: paymentData.method === 'card' ? 'pending-tip' as const : 'paid' as const
          };

          // Handle tip amount if provided during payment (cash payments)
          if (paymentData.tipAmount) {
            updatedOrder.tip = paymentData.tipAmount;
            updatedOrder.total = updatedOrder.subtotal + updatedOrder.tax + updatedOrder.tip - updatedOrder.discount;
            updatedOrder.paymentStatus = 'paid' as const; // Mark as fully paid if tip was included
          }

          orderToUpdate = updatedOrder;
          return updatedOrder;
        }
        return order;
      });

      return updatedOrders;
    });

    // Update table status separately after order is updated
    if (orderToUpdate && orderToUpdate.customerType === 'dine-in' && 
        orderToUpdate.paymentStatus === 'paid' && orderToUpdate.tableNumber) {
      
      console.log('Payment completed for dine-in order:', {
        orderId: orderToUpdate.id,
        orderNumber: orderToUpdate.orderNumber,
        tableNumber: orderToUpdate.tableNumber,
        paymentStatus: orderToUpdate.paymentStatus
      });
      
      setTables(prevTables => {
        const updatedTables = prevTables.map(table => {
          // Check both orderId match and table number match for better reliability
          if (table.orderId === orderToUpdate!.orderNumber || table.number === orderToUpdate!.tableNumber) {
            console.log('Updating table to cleaning status:', table.number);
            return {
              ...table,
              status: 'needs-cleaning' as const,
              orderId: undefined,
              serverName: undefined,
              occupiedTime: undefined,
              totalAmount: undefined
            };
          }
          return table;
        });
        return updatedTables;
      });
    }
  }, []);

  const handleTipAdjustment = useCallback((orderId: string, tipData: any) => {
    let orderToUpdate: Order | null = null;
    
    setOrders(prevOrders => {
      const updatedOrders = prevOrders.map(order => {
        if (order.id === orderId) {
          const updatedOrder = {
            ...order,
            tip: tipData.tipAmount,
            total: tipData.finalTotal,
            paymentStatus: 'paid' as const,
            tipAdjustmentData: {
              adjustedBy: tipData.adjustedBy,
              adjustmentTimestamp: tipData.adjustmentTimestamp,
              receiptTotal: tipData.receiptTotal,
              discrepancyFlag: tipData.discrepancyFlag
            }
          };
          
          orderToUpdate = updatedOrder;
          return updatedOrder;
        }
        return order;
      });

      return updatedOrders;
    });

    // Update table status separately after order is updated
    if (orderToUpdate && orderToUpdate.customerType === 'dine-in' && 
        orderToUpdate.paymentStatus === 'paid' && orderToUpdate.tableNumber) {
      
      console.log('Tip adjustment completed for dine-in order:', {
        orderId: orderToUpdate.id,
        orderNumber: orderToUpdate.orderNumber,
        tableNumber: orderToUpdate.tableNumber,
        paymentStatus: orderToUpdate.paymentStatus
      });
      
      setTables(prevTables => {
        const updatedTables = prevTables.map(table => {
          // Check both orderId match and table number match for better reliability
          if (table.orderId === orderToUpdate!.orderNumber || table.number === orderToUpdate!.tableNumber) {
            console.log('Updating table to cleaning status after tip:', table.number);
            return {
              ...table,
              status: 'needs-cleaning' as const,
              orderId: undefined,
              serverName: undefined,
              occupiedTime: undefined,
              totalAmount: undefined
            };
          }
          return table;
        });
        return updatedTables;
      });
    }
  }, []);

  const handleBulkTipProcess = useCallback((orderIds: string[], tipData: any) => {
    setOrders(prevOrders => 
      prevOrders.map(order => {
        if (orderIds.includes(order.id)) {
          const newTotal = (order.authorizationAmount || order.subtotal + order.tax - order.discount) + tipData.tipAmount;
          return {
            ...order,
            tip: tipData.tipAmount,
            total: newTotal,
            paymentStatus: 'paid' as const,
            tipAdjustmentData: {
              adjustedBy: tipData.adjustedBy,
              adjustmentTimestamp: tipData.adjustmentTimestamp,
              bulkProcessed: true
            }
          };
        }
        return order;
      })
    );
  }, []);

  // Split orders creation handler
  const handleSplitOrdersCreate = useCallback((originalOrderId: string, splitOrdersData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>[]) => {
    setOrders(prevOrders => {
      const originalOrder = prevOrders.find(order => order.id === originalOrderId);
      if (!originalOrder) return prevOrders;

      // Mark original order as parent order and set to cancelled status
      const updatedOriginalOrder = {
        ...originalOrder,
        isParentOrder: true,
        status: 'cancelled' as const,
        orderNotes: `Split into ${splitOrdersData.length} separate orders`
      };

      // Create split orders
      const newSplitOrders: Order[] = splitOrdersData.map((splitData, index) => {
        const timestamp = Date.now() + index; // Ensure unique timestamps
        return {
          ...splitData,
          id: `split-${originalOrderId}-${index + 1}`,
          orderNumber: `${originalOrder.orderNumber}-S${index + 1}`,
          createdAt: new Date().toLocaleString()
        };
      });

      // Return updated orders array
      return prevOrders.map(order => 
        order.id === originalOrderId ? updatedOriginalOrder : order
      ).concat(newSplitOrders);
    });
  }, []);

  // Reservation management functions
  const addReservation = useCallback((newReservation: Omit<Reservation, 'id' | 'createdAt'>) => {
    const reservation: Reservation = {
      ...newReservation,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setReservations(prev => [...prev, reservation]);
    return reservation.id;
  }, []);

  const updateReservation = useCallback((reservationId: string, updates: Partial<Reservation>) => {
    setReservations(prev => 
      prev.map(reservation => 
        reservation.id === reservationId ? { ...reservation, ...updates } : reservation
      )
    );
  }, []);

  const deleteReservation = useCallback((reservationId: string) => {
    setReservations(prev => prev.filter(reservation => reservation.id !== reservationId));
  }, []);

  // Handle Add Order button click - opens To-Go flow
  const handleAddOrderFromOrders = useCallback(() => {
    setToGoCustomerDialogOpen(true);
  }, []);

  // Update existing order function for modify functionality
  const updateOrder = useCallback((orderId: string, updatedOrder: Partial<Order>) => {
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, ...updatedOrder } : order
      )
    );
  }, []);

  // Modify order handlers for different order types
  const handleModifyDineInOrder = useCallback((order: Order) => {
    if (order.tableNumber) {
      const tableInfo: TableInfo = {
        id: order.tableNumber,
        number: order.tableNumber,
        maxCapacity: 4,
        status: 'occupied',
        section: 'A'
      };
      setSelectedTable(tableInfo);
      setModifyingOrder(order);
      setShowDineInMenu(true);
      setCurrentPage('table');
    }
  }, []);

  const handleModifyToGoOrder = useCallback((order: Order) => {
    if (order.customer) {
      setToGoCustomer(order.customer as ToGoCustomer);
      setModifyingOrder(order);
      setShowToGoMenu(true);
      setCurrentPage('dashboard');
    }
  }, []);

  const handleModifyDeliveryOrder = useCallback((order: Order) => {
    if (order.customer) {
      setDeliveryCustomer(order.customer as DeliveryCustomer);
      setModifyingOrder(order);
      setShowDeliveryMenu(true);
      setCurrentPage('dashboard');
    }
  }, []);



  // First check: Device authentication
  if (!isDeviceBound) {
    if (deviceBindingState === 'selection') {
      return (
        <div className="h-screen w-full bg-background">
          <LoginSelection
            onSignIn={handleDeviceSignIn}
            onRegister={handleDeviceRegister}
          />
        </div>
      );
    }
    
    if (deviceBindingState === 'code-entry') {
      return (
        <div className="h-screen w-full bg-background">
          <DeviceCodeLogin
            onBindDevice={handleDeviceCodeSubmit}
            onBack={handleDeviceBindingBack}
            error={deviceBindingError}
          />
        </div>
      );
    }
    
    if (deviceBindingState === 'error') {
      return (
        <div className="h-screen w-full bg-background">
          <LoginError
            onRetry={handleDeviceBindingRetry}
            onBack={handleDeviceBindingBack}
          />
        </div>
      );
    }
    
    if (deviceBindingState === 'success') {
      return (
        <div className="min-h-screen flex flex-col">
          <AuthHeader />
          
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left side - Success message */}
              <div className="text-center lg:text-left space-y-6">
                <div className="space-y-4">
                  <h1 className="text-3xl lg:text-4xl font-bold text-green-600">Device Successfully Bound</h1>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    Your device is now securely connected to SIMPAL POS and ready for operation. 
                    You can now process transactions and manage your business.
                  </p>
                </div>
                
                <div className="space-y-3 text-left">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-muted-foreground">Secure connection established</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-muted-foreground">Ready for transactions</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-muted-foreground">Employee PIN access required</span>
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button onClick={handleDeviceBindingNextStep} className="w-full lg:w-auto">
                    Next Step
                  </Button>
                </div>
              </div>
              
              {/* Right side - Success visual */}
              <div className="flex justify-center lg:justify-end">
                <div className="text-center space-y-6">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold text-green-600">Binding Complete</h2>
                    <p className="text-muted-foreground">
                      Employee PIN login will be required before accessing sales functions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    // Fallback
    return (
      <div className="h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  // Second check: Onboarding (only on first login after device binding)
  if (isFirstLogin && isDeviceBound && onboardingState !== 'complete') {
    if (onboardingState === 'permissions') {
      return (
        <PermissionPage
          currentPermission={currentPermission}
          userRole={userRole}
          onPermissionComplete={handlePermissionComplete}
        />
      );
    }

    if (onboardingState === 'checklist') {
      return (
        <ReminderPage
          userRole={userRole}
          onSkipAll={handleSkipAllReminders}
          onComplete={handleCompleteChecklist}
        />
      );
    }

    if (onboardingState === 'welcome') {
      return (
        <WelcomePage
          onEnterPOS={handleCompleteOnboarding}
        />
      );
    }
  }

  // Third check: Staff authentication (only after device is bound and onboarding complete)
  if (!currentStaff) {
    return (
      <div className="h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">SIMPAL POS</h1>

          <Button onClick={() => setStaffAuthOpen(true)}>
            Staff Login
          </Button>
        </div>

        <StaffAuthDialog
          open={staffAuthOpen}
          onOpenChange={setStaffAuthOpen}
          onStaffAction={handleStaffAction}
          currentStaff={currentStaff}
          staffMembers={staffMembers}
        />
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      <NavigationSidebar
        currentPage={currentPage}
        onPageChange={handlePageChange}
        currentStaff={currentStaff}
        onStaffLogout={handleStaffLogout}
      />
      
      {showDineInMenu && selectedTable ? (
        <DineInOrderingMenu
          table={selectedTable}
          onBack={handleDineInMenuBack}
          onOrderComplete={handleDineInOrderComplete}
          currentStaff={currentStaff}
          onAddOrder={addOrder}
          existingOrders={orders}
          modifyingOrder={modifyingOrder}
          onUpdateOrder={updateOrder}
        />
      ) : showToGoMenu && toGoCustomer ? (
        <ToGoOrderingMenu
          customer={toGoCustomer}
          onBack={handleToGoMenuBack}
          onOrderComplete={handleToGoOrderComplete}
          currentStaff={currentStaff}
          onAddOrder={addOrder}
          existingOrders={orders}
          modifyingOrder={modifyingOrder}
          onUpdateOrder={updateOrder}
        />
      ) : showDeliveryMenu && deliveryCustomer ? (
        <DeliveryOrderingMenu
          customer={deliveryCustomer}
          onBack={handleDeliveryMenuBack}
          onOrderComplete={handleDeliveryOrderComplete}
          currentStaff={currentStaff}
          onAddOrder={addOrder}
          existingOrders={orders}
          modifyingOrder={modifyingOrder}
          onUpdateOrder={updateOrder}
        />
      ) : currentPage === 'dashboard' ? (
        // Mode-based UI replacement
        currentMode === 'table' ? (
          <PageContent 
            page="table"
            currentStaff={currentStaff}
            onPageChange={setCurrentPage}
            onDineInOrder={handleDineInOrder}
            orders={orders}
            onUpdateOrderStatus={updateOrderStatus}
            tables={tables}
            onUpdateTable={updateTable}
            staffMembers={staffMembers}
            onPaymentProcess={handlePaymentProcess}
            onTipAdjustment={handleTipAdjustment}
            onBulkTipProcess={handleBulkTipProcess}
            onSplitOrdersCreate={handleSplitOrdersCreate}
            reservations={reservations}
            onAddReservation={addReservation}
            onUpdateReservation={updateReservation}
            onDeleteReservation={deleteReservation}
            onAddOrder={handleAddOrderFromOrders}
            onModifyDineInOrder={handleModifyDineInOrder}
            onModifyToGoOrder={handleModifyToGoOrder}
            onModifyDeliveryOrder={handleModifyDeliveryOrder}
            currentMode={currentMode}
            onModeChange={handleModeChange}
          />
        ) : (
          <DashboardContent 
            mode={currentMode}
            onModeAction={handleModeAction}
            currentStaff={currentStaff}
          />
        )
      ) : (
        <PageContent 
          page={currentPage}
          currentStaff={currentStaff}
          onPageChange={setCurrentPage}
          onDineInOrder={handleDineInOrder}
          orders={orders}
          onUpdateOrderStatus={updateOrderStatus}
          tables={tables}
          onUpdateTable={updateTable}
          staffMembers={staffMembers}
          onPaymentProcess={handlePaymentProcess}
          onTipAdjustment={handleTipAdjustment}
          onBulkTipProcess={handleBulkTipProcess}
          onSplitOrdersCreate={handleSplitOrdersCreate}
          reservations={reservations}
          onAddReservation={addReservation}
          onUpdateReservation={updateReservation}
          onDeleteReservation={deleteReservation}
          onAddOrder={handleAddOrderFromOrders}
          onModifyDineInOrder={handleModifyDineInOrder}
          onModifyToGoOrder={handleModifyToGoOrder}
          onModifyDeliveryOrder={handleModifyDeliveryOrder}
          currentMode={currentMode}
          onModeChange={handleModeChange}
        />
      )}

      <StaffAuthDialog
        open={staffAuthOpen}
        onOpenChange={setStaffAuthOpen}
        onStaffAction={handleStaffAction}
        currentStaff={currentStaff}
        staffMembers={staffMembers}
      />

      <ModeSettingsDialog
        open={modeSettingsOpen}
        onOpenChange={setModeSettingsOpen}
        currentMode={currentMode}
        onModeChange={handleModeChange}
        requiresAdminAuth={false}
      />

      <ToGoCustomerDialog
        open={toGoCustomerDialogOpen}
        onOpenChange={setToGoCustomerDialogOpen}
        onCustomerInfoSubmit={handleToGoCustomerSubmit}
      />

      <DeliveryCustomerDialog
        open={deliveryCustomerDialogOpen}
        onOpenChange={setDeliveryCustomerDialogOpen}
        onCustomerInfoSubmit={handleDeliveryCustomerSubmit}
      />
    </div>
  );
}