import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { 
  Plus,
  Search,
  Filter,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Phone,
  Edit,
  Trash2,
  Check,
  AlertTriangle
} from 'lucide-react';
import type { Reservation } from '../App';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  pin: string;
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
}

interface ReservationsContentProps {
  reservations?: Reservation[];
  onAddReservation?: (reservation: Omit<Reservation, 'id' | 'createdAt'>) => string;
  onUpdateReservation?: (reservationId: string, updates: Partial<Reservation>) => void;
  onDeleteReservation?: (reservationId: string) => void;
  currentStaff: StaffMember;
}

export function ReservationsContent({ 
  reservations = [], 
  onAddReservation, 
  onUpdateReservation, 
  onDeleteReservation,
  currentStaff 
}: ReservationsContentProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reservationToDelete, setReservationToDelete] = useState<Reservation | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    guestName: '',
    phone: '',
    email: '',
    partySize: '',
    date: new Date(),
    time: '',
    tableNumber: 'none',
    notes: ''
  });

  const timeSlots = [
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
    '20:00', '20:30', '21:00', '21:30', '22:00'
  ];

  const tables = [
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
    '11', '12', '13', '14', '15', '16'
  ];

  const handleAddReservation = () => {
    setEditingReservation(null);
    setFormData({
      guestName: '',
      phone: '',
      email: '',
      partySize: '',
      date: new Date(),
      time: '',
      tableNumber: 'none',
      notes: ''
    });
    setShowDialog(true);
  };

  const handleEditReservation = (reservation: Reservation) => {
    setEditingReservation(reservation);
    setFormData({
      guestName: reservation.guestName,
      phone: reservation.phone,
      email: reservation.email || '',
      partySize: reservation.partySize.toString(),
      date: new Date(reservation.date),
      time: reservation.time,
      tableNumber: reservation.tableNumber || 'none',
      notes: reservation.notes || ''
    });
    setShowDialog(true);
  };

  const handleSaveReservation = () => {
    if (!formData.guestName || !formData.phone || !formData.partySize || !formData.time) {
      toast('Please fill in all required fields');
      return;
    }

    const reservationData = {
      guestName: formData.guestName,
      phone: formData.phone,
      email: formData.email,
      partySize: parseInt(formData.partySize),
      date: formData.date,
      time: formData.time,
      tableNumber: formData.tableNumber === 'none' ? undefined : formData.tableNumber,
      status: editingReservation?.status || 'confirmed' as const,
      notes: formData.notes
    };

    if (editingReservation) {
      onUpdateReservation?.(editingReservation.id, reservationData);
      toast('Reservation updated successfully');
    } else {
      onAddReservation?.(reservationData);
      toast('Reservation created successfully');
    }

    setShowDialog(false);
  };

  const handleStatusChange = (reservationId: string, newStatus: Reservation['status']) => {
    onUpdateReservation?.(reservationId, { status: newStatus });
    toast(`Reservation status updated to ${newStatus}`);
  };

  const handleDeleteClick = (reservation: Reservation) => {
    setReservationToDelete(reservation);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (reservationToDelete) {
      onDeleteReservation?.(reservationToDelete.id);
      toast('Reservation deleted successfully');
      setDeleteDialogOpen(false);
      setReservationToDelete(null);
    }
  };

  const getStatusBadgeVariant = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'seated': return 'secondary';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      case 'no-show': return 'destructive';
      default: return 'default';
    }
  };

  // Filter reservations by search and status
  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = reservation.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reservation.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Separate upcoming and completed reservations
  const upcomingReservations = filteredReservations
    .filter(r => r.status !== 'completed')
    .sort((a, b) => {
      // Sort by date and time (nearest first)
      try {
        const dateTimeA = new Date(a.date);
        const dateTimeB = new Date(b.date);
        dateTimeA.setHours(parseInt(a.time.split(':')[0]), parseInt(a.time.split(':')[1]));
        dateTimeB.setHours(parseInt(b.time.split(':')[0]), parseInt(b.time.split(':')[1]));
        return dateTimeA.getTime() - dateTimeB.getTime();
      } catch (error) {
        console.error('Error sorting reservations:', error);
        return 0;
      }
    });

  const completedReservations = filteredReservations
    .filter(r => r.status === 'completed')
    .sort((a, b) => {
      // Sort completed by most recent first
      try {
        const dateTimeA = new Date(a.date);
        const dateTimeB = new Date(b.date);
        dateTimeA.setHours(parseInt(a.time.split(':')[0]), parseInt(a.time.split(':')[1]));
        dateTimeB.setHours(parseInt(b.time.split(':')[0]), parseInt(b.time.split(':')[1]));
        return dateTimeB.getTime() - dateTimeA.getTime();
      } catch (error) {
        console.error('Error sorting reservations:', error);
        return 0;
      }
    });

  const todayReservations = upcomingReservations;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Reservations</h1>
          <p className="text-muted-foreground">Manage restaurant reservations and bookings</p>
        </div>
        <Button onClick={handleAddReservation}>
          <Plus size={16} className="mr-2" />
          New Reservation
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <Filter size={16} className="mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="seated">Seated</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="no-show">No Show</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-semibold">{upcomingReservations.length}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                <Clock size={20} className="text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Seated Now</p>
                <p className="text-2xl font-semibold">{reservations.filter(r => r.status === 'seated').length}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                <Users size={20} className="text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed Today</p>
                <p className="text-2xl font-semibold">{completedReservations.filter(r => {
                  const today = new Date();
                  const reservationDate = new Date(r.date);
                  return reservationDate.toDateString() === today.toDateString();
                }).length}</p>
              </div>
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center">
                <Check size={20} className="text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Guests</p>
                <p className="text-2xl font-semibold">{upcomingReservations.reduce((sum, r) => sum + r.partySize, 0)}</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                <Users size={20} className="text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reservations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Upcoming Reservations
            {upcomingReservations.length > 0 && (
              <Badge variant="outline" className="ml-2">
                {upcomingReservations.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {upcomingReservations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No upcoming reservations</p>
              </div>
            ) : (
              upcomingReservations.map((reservation) => (
                <div key={reservation.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex-1">
                      <div className="font-semibold">{reservation.guestName}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1">
                          <Phone size={12} />
                          {reservation.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {reservation.partySize} guests
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarIcon size={12} />
                          {new Date(reservation.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {reservation.time}
                        </span>
                        {reservation.tableNumber && (
                          <span>Table {reservation.tableNumber}</span>
                        )}
                      </div>
                      {reservation.notes && (
                        <div className="text-sm text-muted-foreground mt-1 italic">
                          "{reservation.notes}"
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(reservation.status)}>
                      {reservation.status}
                    </Badge>
                    
                    {(reservation.status === 'confirmed' || reservation.status === 'seated') && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleStatusChange(reservation.id, 'completed')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check size={14} className="mr-1" />
                        Complete
                      </Button>
                    )}
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEditReservation(reservation)}
                    >
                      <Edit size={14} />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteClick(reservation)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Completed Reservations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            Completed Reservations
            {completedReservations.length > 0 && (
              <Badge variant="outline" className="ml-2">
                {completedReservations.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {completedReservations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No completed reservations</p>
              </div>
            ) : (
              completedReservations.map((reservation) => (
                <div key={reservation.id} className="flex items-center justify-between p-4 border rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex-1">
                      <div className="font-medium text-muted-foreground">{reservation.guestName}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1">
                          <Phone size={12} />
                          {reservation.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {reservation.partySize} guests
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarIcon size={12} />
                          {new Date(reservation.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {reservation.time}
                        </span>
                        {reservation.tableNumber && (
                          <span>Table {reservation.tableNumber}</span>
                        )}
                      </div>
                      {reservation.notes && (
                        <div className="text-sm text-muted-foreground mt-1 italic">
                          "{reservation.notes}"
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Completed
                    </Badge>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEditReservation(reservation)}
                    >
                      <Edit size={14} />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteClick(reservation)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Reservation Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingReservation ? 'Edit Reservation' : 'New Reservation'}
            </DialogTitle>
            <DialogDescription>
              {editingReservation ? 'Update reservation details' : 'Create a new reservation for your guest'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guestName">Guest Name *</Label>
                <Input
                  id="guestName"
                  value={formData.guestName}
                  onChange={(e) => setFormData(prev => ({ ...prev, guestName: e.target.value }))}
                  placeholder="John Smith"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john@example.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="partySize">Party Size *</Label>
                <Select value={formData.partySize} onValueChange={(value) => setFormData(prev => ({ ...prev, partySize: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5,6,7,8,9,10].map(size => (
                      <SelectItem key={size} value={size.toString()}>{size} {size === 1 ? 'guest' : 'guests'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date.toISOString().split('T')[0]}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: new Date(e.target.value) }))}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Select value={formData.time} onValueChange={(value) => setFormData(prev => ({ ...prev, time: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map(time => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="table">Table (Optional)</Label>
                <Select value={formData.tableNumber} onValueChange={(value) => setFormData(prev => ({ ...prev, tableNumber: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select table" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No table assigned</SelectItem>
                    {tables.map(table => (
                      <SelectItem key={table} value={table}>Table {table}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Special requests, allergies, etc."
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveReservation} className="flex-1">
                {editingReservation ? 'Update' : 'Create'} Reservation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Beautiful Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <AlertDialogTitle className="text-xl font-semibold">
              Delete Reservation
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-center">
              {reservationToDelete && (
                <>
                  Are you sure you want to delete the reservation for{' '}
                  <span className="font-semibold text-foreground">{reservationToDelete.guestName}</span>
                  {' '}on{' '}
                  <span className="font-semibold text-foreground">
                    {new Date(reservationToDelete.date).toLocaleDateString()} at {reservationToDelete.time}
                  </span>
                  ?
                  <br />
                  <br />
                  <span className="text-red-600 dark:text-red-400 font-medium">
                    This action cannot be undone.
                  </span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-3 pt-6">
            <AlertDialogCancel className="flex-1" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 size={16} className="mr-2" />
              Delete Reservation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}