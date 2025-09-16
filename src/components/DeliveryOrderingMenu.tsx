import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { CartItem } from './OrderCartDialog';
import { ItemCustomizationDialog } from './ItemCustomizationDialog';
import { menuItems, menuCategories, MenuItem, MenuCategory } from '../data/menuData';
import { ItemCustomization } from '../App';
import { toast } from 'sonner@2.0.3';
import { 
  Search, 
  Plus, 
  Minus,
  X,
  ChefHat,
  Clock,
  AlertTriangle,
  ArrowLeft,
  User,
  Phone,
  MessageSquare,
  Trash2,
  Image,
  Edit3,
  MapPin,
  Truck,
  Send
} from 'lucide-react';

interface DeliveryCustomer {
  name: string;
  phone: string;
  address: string;
  notes?: string;
  estimatedDeliveryTime?: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
}

interface DeliveryOrderingMenuProps {
  customer: DeliveryCustomer;
  onBack: () => void;
  onOrderComplete: () => void;
  currentStaff: StaffMember | null;
  onAddOrder: (order: any) => string;
  existingOrders?: any[];
  modifyingOrder?: any; // Order being modified
  onUpdateOrder?: (orderId: string, updatedOrder: any) => void; // Function to update existing order
}

export function DeliveryOrderingMenu({ customer, onBack, onOrderComplete, currentStaff, onAddOrder, existingOrders = [], modifyingOrder, onUpdateOrder }: DeliveryOrderingMenuProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [customizationDialogOpen, setCustomizationDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedCartItemForEdit, setSelectedCartItemForEdit] = useState<CartItem | null>(null);
  const [orderNotes, setOrderNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Load existing order data if modifying
  useEffect(() => {
    if (modifyingOrder) {
      // Convert order items to cart items format
      const existingCartItems: CartItem[] = modifyingOrder.items.map((orderItem: any) => ({
        id: orderItem.id,
        name: orderItem.menuItem.name,
        price: orderItem.menuItem.price,
        quantity: orderItem.quantity,
        category: orderItem.menuItem.category,
        preparationTime: orderItem.menuItem.preparationTime || 10,
        customizations: orderItem.customizations,
        specialInstructions: orderItem.notes
      }));
      setCartItems(existingCartItems);
      setOrderNotes(modifyingOrder.orderNotes || '');
    }
  }, [modifyingOrder]);

  // REMOVED: No longer check for existing orders since each Delivery order should be separate
  // Each Delivery order is now independent and doesn't combine with previous orders
  const existingCustomerOrder = null;

  if (!currentStaff) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground">Please log in to access the ordering system.</p>
        </div>
      </div>
    );
  }

  // Filter items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const isAvailable = item.isAvailable; // Only show available items for ordering
    
    return matchesSearch && matchesCategory && isAvailable;
  });

  // Cart functions
  const addToCart = (item: MenuItem) => {
    setSelectedItem(item);
    setSelectedCartItemForEdit(null);
    setCustomizationDialogOpen(true);
  };

  const handleCustomizationConfirm = (quantity: number, customization: ItemCustomization) => {
    if (selectedCartItemForEdit) {
      // Update existing cart item
      setCartItems(prev => prev.map(item => 
        item.id === selectedCartItemForEdit.id 
          ? { ...item, quantity, customizations: customization }
          : item
      ));
      toast(`Updated ${selectedCartItemForEdit.name}`);
      setSelectedCartItemForEdit(null);
    } else if (selectedItem) {
      // Create a unique ID for this customized item
      const customizedItemId = `${selectedItem.id}-${Date.now()}`;
      
      const newCartItem: CartItem = {
        id: customizedItemId,
        name: selectedItem.name,
        price: selectedItem.price,
        quantity: quantity,
        category: selectedItem.category,
        preparationTime: selectedItem.preparationTime,
        customizations: customization
      };
      
      setCartItems(prev => [...prev, newCartItem]);
      toast(`Added ${selectedItem.name} to cart`);
    }
    setSelectedItem(null);
  };

  const handleEditCartItem = (cartItem: CartItem) => {
    setSelectedCartItemForEdit(cartItem);
    setSelectedItem(null);
    setCustomizationDialogOpen(true);
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    
    setCartItems(cartItems.map(item => 
      item.id === itemId ? { ...item, quantity } : item
    ));
  };

  const removeFromCart = (itemId: string) => {
    const item = cartItems.find(cartItem => cartItem.id === itemId);
    setCartItems(cartItems.filter(cartItem => cartItem.id !== itemId));
    
    if (item) {
      toast(`Removed ${item.name} from cart`);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setOrderNotes('');
    toast('Cart cleared');
  };

  const getTotalItems = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getItemQuantity = (itemId: string) => {
    // Sum up quantities for all cart items that match this menu item
    return cartItems
      .filter(cartItem => cartItem.id.startsWith(itemId))
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = 2.99; // Standard delivery fee
  const tax = (subtotal + deliveryFee) * 0.0825; // 8.25% tax rate on subtotal + delivery fee
  const total = subtotal + deliveryFee + tax;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedPrepTime = Math.max(...cartItems.map(item => item.preparationTime * item.quantity), 0);

  const handleSendToKitchen = async () => {
    if (cartItems.length === 0) {
      toast('Cart is empty');
      return;
    }

    if (!currentStaff) {
      toast('Unable to process order - missing staff information');
      return;
    }

    setIsProcessing(true);

    // Convert cart items to order items format
    const orderItems = cartItems.map(cartItem => {
      // Find the full menu item data
      const fullMenuItem = menuItems.find(item => item.id.startsWith(cartItem.id.split('-')[0]));
      
      return {
        id: cartItem.id,
        menuItem: fullMenuItem || {
          id: cartItem.id,
          name: cartItem.name,
          nameEn: cartItem.name,
          price: cartItem.price,
          category: cartItem.category,
          description: '',
          allergens: [],
          isAvailable: true,
          preparationTime: cartItem.preparationTime,
          ingredients: [],
          tags: []
        },
        quantity: cartItem.quantity,
        customizations: cartItem.customizations,
        notes: cartItem.specialInstructions
      };
    });

    if (modifyingOrder && onUpdateOrder) {
      // Update existing order
      const updatedOrder = {
        ...modifyingOrder,
        items: orderItems,
        subtotal: subtotal,
        tax: tax,
        total: total,
        deliveryFee: deliveryFee,
        orderNotes: orderNotes
      };

      setTimeout(() => {
        onUpdateOrder(modifyingOrder.id, updatedOrder);
        toast(`Order ${modifyingOrder.orderNumber} updated successfully!`);
        setIsProcessing(false);
        
        // Clear cart and notes
        setCartItems([]);
        setOrderNotes('');
        
        // Navigate back
        onOrderComplete();
      }, 1500);
    } else {
      // Create new delivery order
      const newOrder = {
        customer: customer,
        customerType: 'delivery' as const,
        status: 'preparing' as const,
        items: orderItems,
        subtotal: subtotal,
        tax: tax,
        tip: 0,
        discount: 0,
        total: total,
        deliveryFee: deliveryFee,
        paymentStatus: 'unpaid' as const,
        staffId: currentStaff.id,
        staffName: currentStaff.name,
        orderNotes: orderNotes
      };

      // Simulate sending to kitchen
      setTimeout(() => {
        const orderNumber = onAddOrder(newOrder);
        toast(`Delivery order ${orderNumber} sent to kitchen successfully!`);
        setIsProcessing(false);
        
        // Clear cart and notes
        setCartItems([]);
        setOrderNotes('');
        
        // Navigate back to dashboard
        onOrderComplete();
      }, 1500);
    }
  };

  return (
    <div className="flex-1 flex h-screen">
      {/* Left Side - Menu Items */}
      <div className="flex-1 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={onBack}>
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1>{modifyingOrder ? 'Modify Delivery Order' : 'Delivery Ordering Menu'}</h1>
                <p className="text-muted-foreground">
                  {modifyingOrder && (
                    <span className="text-blue-600 font-medium">
                      Modifying Order: {modifyingOrder.orderNumber} • 
                    </span>
                  )}
                  Order for: {customer.name} • {customer.phone}
                  {customer.estimatedDeliveryTime && ` • Delivery: ${customer.estimatedDeliveryTime}`}
                </p>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-md mb-4">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('all')}
              className="whitespace-nowrap"
            >
              All Items
            </Button>
            {menuCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                  className="whitespace-nowrap"
                >
                  <Icon size={16} className="mr-2" />
                  {category.name}
                </Button>
              );
            })}
          </div>

          {/* Menu Items Grid - Scrollable */}
          <div className="flex-1 overflow-y-auto">
            {filteredItems.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No available items found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                {filteredItems.map((item) => {
                  const quantity = getItemQuantity(item.id);
                  
                  return (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        {/* Image */}
                        <div className="relative h-32 w-full overflow-hidden rounded-t-lg">
                          {item.image ? (
                            <ImageWithFallback
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover transition-transform hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <Image size={32} className="text-muted-foreground" />
                            </div>
                          )}
                        </div>

                        <div className="p-4 space-y-3">
                          {/* Item Info */}
                          <div>
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h3 className="font-medium">{item.name}</h3>
                                <p className="text-sm text-muted-foreground">{item.nameEn}</p>
                              </div>
                              <span className="font-bold text-lg">${item.price.toFixed(2)}</span>
                            </div>
                            
                            <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                          </div>

                          {/* Details Row */}
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Clock size={14} />
                              {item.preparationTime} min
                            </div>
                            {item.allergens.length > 0 && (
                              <div className="flex items-center gap-1">
                                <AlertTriangle size={14} className="text-amber-500" />
                                <span className="text-xs text-amber-600">Allergens</span>
                              </div>
                            )}
                          </div>

                          <Separator />

                          {/* Add to Cart Controls */}
                          <div className="flex items-center justify-between">
                            {quantity === 0 ? (
                              <Button 
                                onClick={() => addToCart(item)}
                                className="w-full"
                              >
                                <Plus size={16} className="mr-2" />
                                Add to Cart
                              </Button>
                            ) : (
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      // Find the first item with this base ID and decrease its quantity
                                      const existingItem = cartItems.find(cartItem => cartItem.id.startsWith(item.id));
                                      if (existingItem) {
                                        updateQuantity(existingItem.id, existingItem.quantity - 1);
                                      }
                                    }}
                                    className="h-8 w-8 p-0"
                                  >
                                    -
                                  </Button>
                                  <span className="w-8 text-center font-medium">{quantity}</span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      // Find the first item with this base ID and increase its quantity
                                      const existingItem = cartItems.find(cartItem => cartItem.id.startsWith(item.id));
                                      if (existingItem) {
                                        updateQuantity(existingItem.id, existingItem.quantity + 1);
                                      } else {
                                        // If no existing item, add new one
                                        addToCart(item);
                                      }
                                    }}
                                    className="h-8 w-8 p-0"
                                  >
                                    +
                                  </Button>
                                </div>
                                <span className="font-medium">
                                  ${(item.price * quantity).toFixed(2)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Side - Cart (Square POS Style) */}
      <div className="w-96 border-l bg-muted/20 p-6 flex flex-col">
        {/* Cart Header */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Current Order</h2>
          <div className="text-sm text-muted-foreground">
            Delivery • {totalItems} items
          </div>
          
          {/* Customer Info */}
          <Card className="mt-3">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Truck size={14} />
                <span className="text-sm font-medium">Delivery Information</span>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{customer.name}</span>
                  <Phone size={12} />
                  <span>{customer.phone}</span>
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                  <span className="text-xs">{customer.address}</span>
                </div>
                {customer.estimatedDeliveryTime && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock size={12} />
                    <span>Delivery: {customer.estimatedDeliveryTime}</span>
                  </div>
                )}
                {customer.notes && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MessageSquare size={12} className="mt-0.5" />
                    <span>{customer.notes}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Existing Order Alert */}
          {existingCustomerOrder && !modifyingOrder && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-blue-800">
                  Existing Order: {existingCustomerOrder.orderNumber}
                </span>
                <Badge variant="outline" className="text-xs">
                  {existingCustomerOrder.items.length} items - ${existingCustomerOrder.total.toFixed(2)}
                </Badge>
              </div>
              <p className="text-xs text-blue-600">
                New items will be added to this order when sent to kitchen
              </p>
            </div>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-hidden">
          {cartItems.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                <ChefHat size={24} className="text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No items in cart</p>
              <p className="text-sm text-muted-foreground">Add items from the menu to start</p>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        {/* Thumbnail */}
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          {item.image ? (
                            <ImageWithFallback
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <Image size={16} className="text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-sm">{item.name}</h4>
                              <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditCartItem(item)}
                              className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700 flex-shrink-0"
                              title="Edit item"
                            >
                              <Edit3 size={12} />
                            </Button>
                          </div>
                          
                          {/* Customizations */}
                          {item.customizations && (
                            <div className="mt-1 space-y-1">
                              {item.customizations.extras.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {item.customizations.extras.map((extra, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      +{extra}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {item.customizations.removals.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {item.customizations.removals.map((removal, index) => (
                                    <Badge key={index} variant="destructive" className="text-xs">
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
                        </div>
                        
                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          {/* Quantity Controls */}
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                              className="h-6 w-6 p-0"
                            >
                              <Minus size={12} />
                            </Button>
                            <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="h-6 w-6 p-0"
                            >
                              <Plus size={12} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFromCart(item.id)}
                              className="h-6 w-6 p-0 text-destructive hover:text-destructive ml-1"
                            >
                              <X size={12} />
                            </Button>
                          </div>
                          
                          {/* Item Total */}
                          <p className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Order Notes */}
        {cartItems.length > 0 && (
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="order-notes" className="text-sm font-medium">Special Instructions</Label>
              <Textarea
                id="order-notes"
                placeholder="Any special instructions for the kitchen or delivery..."
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                className="mt-2 min-h-[60px] resize-none"
              />
            </div>

            <Separator />

            {/* Order Summary */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal ({totalItems} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Est. Prep Time</span>
                <span>{estimatedPrepTime} mins</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                onClick={handleSendToKitchen}
                disabled={cartItems.length === 0 || isProcessing}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <Send size={16} className="mr-2" />
                    {modifyingOrder ? 'Update Order' : 'Send to Kitchen'}
                  </>
                )}
              </Button>
              
              {cartItems.length > 0 && !isProcessing && (
                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="w-full"
                  size="sm"
                >
                  <Trash2 size={14} className="mr-2" />
                  Clear Cart
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Item Customization Dialog */}
      <ItemCustomizationDialog
        open={customizationDialogOpen}
        onOpenChange={setCustomizationDialogOpen}
        item={selectedItem || selectedCartItemForEdit}
        existingCustomization={selectedCartItemForEdit?.customizations}
        existingQuantity={selectedCartItemForEdit?.quantity}
        onConfirm={handleCustomizationConfirm}
      />
    </div>
  );
}