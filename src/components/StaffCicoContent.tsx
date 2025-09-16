import { useState, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { StaffMember } from './StaffAuthDialog';
import { toast } from 'sonner@2.0.3';
import { Search, Plus, Edit3, FileText, Users, Clock, TrendingUp } from 'lucide-react';

interface StaffRecord {
  id: string;
  staffName: string;
  role: string;
  clockInTime?: string;
  clockOutTime?: string;
  totalHours: number;
  status: 'completed' | 'in-progress' | 'missing';
  date: string;
}

interface StaffCicoProps {
  staffMembers: StaffMember[];
  currentStaff: StaffMember | null;
}

export function StaffCicoContent({ staffMembers, currentStaff }: StaffCicoProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addRecordDialogOpen, setAddRecordDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<StaffRecord | null>(null);

  // Generate sample staff records for today
  const staffRecords = useMemo<StaffRecord[]>(() => {
    const today = new Date().toISOString().split('T')[0];
    return staffMembers.map((staff, index) => {
      const isToday = selectedDate === today;
      const hasWorked = Math.random() > 0.3;
      const isCurrentlyWorking = isToday && staff.isClockedIn;
      
      let status: 'completed' | 'in-progress' | 'missing' = 'missing';
      let clockInTime: string | undefined;
      let clockOutTime: string | undefined;
      let totalHours = 0;

      if (isCurrentlyWorking) {
        status = 'in-progress';
        clockInTime = staff.clockInTime ? 
          new Date(staff.clockInTime.getTime() - Math.random() * 4 * 60 * 60 * 1000).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
          }) : '09:00';
        const hoursWorked = staff.clockInTime ? 
          (Date.now() - staff.clockInTime.getTime()) / (1000 * 60 * 60) : 0;
        totalHours = hoursWorked;
      } else if (hasWorked) {
        status = 'completed';
        const startHour = 8 + Math.random() * 2;
        const endHour = startHour + 7 + Math.random() * 2;
        clockInTime = `${Math.floor(startHour).toString().padStart(2, '0')}:${Math.floor((startHour % 1) * 60).toString().padStart(2, '0')}`;
        clockOutTime = `${Math.floor(endHour).toString().padStart(2, '0')}:${Math.floor((endHour % 1) * 60).toString().padStart(2, '0')}`;
        totalHours = endHour - startHour;
      }

      return {
        id: staff.id,
        staffName: staff.name,
        role: staff.role,
        clockInTime,
        clockOutTime,
        totalHours,
        status,
        date: selectedDate
      };
    });
  }, [staffMembers, selectedDate]);

  const filteredRecords = staffRecords.filter(record =>
    record.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const summaryData = useMemo(() => {
    const totalStaff = staffRecords.length;
    const activeStaff = staffRecords.filter(r => r.status === 'in-progress').length;
    const totalHours = staffRecords.reduce((sum, r) => sum + r.totalHours, 0);
    
    return { totalStaff, activeStaff, totalHours };
  }, [staffRecords]);

  const handleEditRecord = (record: StaffRecord) => {
    setSelectedRecord(record);
    setEditDialogOpen(true);
  };

  const handleSaveChanges = () => {
    toast('Changes saved successfully');
  };

  const handleExportData = () => {
    toast('Exporting timesheet data...');
  };

  const getStatusBadge = (status: StaffRecord['status']) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'in-progress':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">In Progress</Badge>;
      case 'missing':
        return <Badge variant="destructive">Missing</Badge>;
    }
  };

  const formatTime = (time?: string) => {
    return time || '--:--';
  };

  const formatHours = (hours: number) => {
    return hours > 0 ? `${hours.toFixed(1)}h` : '--';
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="flex items-center justify-between p-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Staff CICO (Clock in/out)</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage staff time tracking and attendance</p>
          </div>
          <div className="flex items-center gap-4">
            <Label htmlFor="date-select" className="text-sm font-medium">Date:</Label>
            <Input
              id="date-select"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
            />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 border-b border-border bg-card">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search staff by name or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={addRecordDialogOpen} onOpenChange={setAddRecordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Record
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Time Record</DialogTitle>
                  <DialogDescription>
                    Add a new time record for a staff member
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Staff Member</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select staff member" />
                      </SelectTrigger>
                      <SelectContent>
                        {staffMembers.map((staff) => (
                          <SelectItem key={staff.id} value={staff.id}>
                            {staff.name} - {staff.role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Clock In Time</Label>
                      <Input type="time" />
                    </div>
                    <div className="space-y-2">
                      <Label>Clock Out Time</Label>
                      <Input type="time" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setAddRecordDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => {
                      setAddRecordDialogOpen(false);
                      toast('Record added successfully');
                    }}>
                      Add Record
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" size="sm" onClick={handleExportData}>
              <FileText className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Staff Table */}
        <Card className="w-full max-w-[80%] mx-auto">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold">Staff Name</TableHead>
                  <TableHead className="font-semibold">Role</TableHead>
                  <TableHead className="font-semibold">Clock-in Time</TableHead>
                  <TableHead className="font-semibold">Clock-out Time</TableHead>
                  <TableHead className="font-semibold">Total Hours</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.staffName}</TableCell>
                    <TableCell className="text-muted-foreground">{record.role}</TableCell>
                    <TableCell>{formatTime(record.clockInTime)}</TableCell>
                    <TableCell>{formatTime(record.clockOutTime)}</TableCell>
                    <TableCell>{formatHours(record.totalHours)}</TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditRecord(record)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-6 max-w-2xl">
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Staff Today
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-semibold">{summaryData.totalStaff}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Active Staff
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-semibold text-green-600">{summaryData.activeStaff}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-muted/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Total Hours Worked
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-semibold">{summaryData.totalHours.toFixed(1)}h</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-border bg-card p-6">
        <div className="flex justify-end gap-3">
          <Button variant="outline">Close</Button>
          <Button onClick={handleSaveChanges}>Save Changes</Button>
        </div>
      </div>

      {/* Edit Record Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Time Record</DialogTitle>
            <DialogDescription>
              Edit the time record for this staff member
            </DialogDescription>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Staff Member</Label>
                <Input value={selectedRecord.staffName} disabled />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Clock In Time</Label>
                  <Input type="time" defaultValue={selectedRecord.clockInTime} />
                </div>
                <div className="space-y-2">
                  <Label>Clock Out Time</Label>
                  <Input type="time" defaultValue={selectedRecord.clockOutTime} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select defaultValue={selectedRecord.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="missing">Missing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  setEditDialogOpen(false);
                  toast('Record updated successfully');
                }}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}