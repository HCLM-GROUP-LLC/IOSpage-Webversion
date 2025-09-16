import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { 
  Users, 
  UserPlus, 
  Edit3, 
  Trash2, 
  Shield, 
  Settings,
  ArrowLeft,
  Save,
  Plus
} from 'lucide-react';

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'sales' | 'menu' | 'staff' | 'system' | 'reports';
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isCustom: boolean;
}

export interface ExtendedStaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  pin: string;
  status: 'active' | 'inactive';
  isClockedIn: boolean;
  clockInTime?: Date;
  totalHoursToday?: number;
  createdAt: string;
}

interface StaffRolesPermissionsContentProps {
  onPageChange?: (page: string) => void;
}

export function StaffRolesPermissionsContent({ onPageChange }: StaffRolesPermissionsContentProps) {
  // Available permissions
  const [permissions] = useState<Permission[]>([
    // Sales permissions
    { id: 'process_payments', name: 'Process Payments', description: 'Accept credit card and cash payments', category: 'sales' },
    { id: 'process_refunds', name: 'Process Refunds', description: 'Issue refunds and void transactions', category: 'sales' },
    { id: 'apply_discounts', name: 'Apply Discounts', description: 'Apply discounts and promotions to orders', category: 'sales' },
    { id: 'access_sales_reports', name: 'Access Sales Reports', description: 'View daily, weekly, and monthly sales reports', category: 'reports' },
    
    // Menu permissions
    { id: 'modify_menu', name: 'Modify Menu', description: 'Add, edit, or remove menu items and prices', category: 'menu' },
    { id: 'manage_inventory', name: 'Manage Inventory', description: 'Update inventory levels and stock status', category: 'menu' },
    
    // Staff permissions
    { id: 'view_staff_data', name: 'View Staff Data', description: 'Access staff schedules and time tracking', category: 'staff' },
    { id: 'manage_staff', name: 'Manage Staff', description: 'Add, edit, and remove staff members', category: 'staff' },
    { id: 'view_staff_reports', name: 'View Staff Reports', description: 'Access staff performance and hours reports', category: 'reports' },
    
    // System permissions
    { id: 'system_settings', name: 'System Settings', description: 'Access system configuration and settings', category: 'system' },
    { id: 'backup_data', name: 'Backup Data', description: 'Create and manage data backups', category: 'system' },
    { id: 'manage_hardware', name: 'Manage Hardware', description: 'Configure printers, cash drawers, and terminals', category: 'system' },
    
    // Reports permissions
    { id: 'financial_reports', name: 'Financial Reports', description: 'Access detailed financial and tax reports', category: 'reports' },
    { id: 'export_data', name: 'Export Data', description: 'Export reports and data to external formats', category: 'reports' }
  ]);

  // Predefined roles
  const [roles, setRoles] = useState<Role[]>([
    {
      id: 'manager',
      name: 'Manager',
      description: 'Full access to all system functions',
      permissions: permissions.map(p => p.id),
      isCustom: false
    },
    {
      id: 'cashier',
      name: 'Cashier',
      description: 'Handle payments and basic sales functions',
      permissions: ['process_payments', 'apply_discounts', 'access_sales_reports'],
      isCustom: false
    },
    {
      id: 'waiter',
      name: 'Waiter',
      description: 'Take orders and manage tables',
      permissions: ['process_payments', 'view_staff_data'],
      isCustom: false
    }
  ]);

  // Staff members with extended information
  const [staffMembers, setStaffMembers] = useState<ExtendedStaffMember[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@restaurant.com',
      phone: '(555) 123-4567',
      roleId: 'manager',
      pin: '0000',
      status: 'active',
      isClockedIn: false,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@restaurant.com',
      phone: '(555) 234-5678',
      roleId: 'waiter',
      pin: '0001',
      status: 'active',
      isClockedIn: false,
      createdAt: '2024-01-20'
    },
    {
      id: '3',
      name: 'Mike Chen',
      email: 'mike.chen@restaurant.com',
      phone: '(555) 345-6789',
      roleId: 'cashier',
      pin: '0002',
      status: 'active',
      isClockedIn: false,
      createdAt: '2024-02-01'
    },
    {
      id: '4',
      name: 'Emma Davis',
      email: 'emma.davis@restaurant.com',
      phone: '(555) 456-7890',
      roleId: 'waiter',
      pin: '0003',
      status: 'inactive',
      isClockedIn: false,
      createdAt: '2024-02-10'
    }
  ]);

  const [selectedStaff, setSelectedStaff] = useState<ExtendedStaffMember | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('staff');

  // Form states
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    roleId: '',
    pin: '',
    status: 'active' as 'active' | 'inactive'
  });

  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('more');
    }
  };

  const getRoleName = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : 'Unknown Role';
  };

  const getPermissionsByCategory = (category: string) => {
    return permissions.filter(p => p.category === category);
  };

  const handleAddStaff = () => {
    setSelectedStaff(null);
    setStaffForm({
      name: '',
      email: '',
      phone: '',
      roleId: '',
      pin: '',
      status: 'active'
    });
    setIsEditing(false);
    setIsStaffDialogOpen(true);
  };

  const handleEditStaff = (staff: ExtendedStaffMember) => {
    setSelectedStaff(staff);
    setStaffForm({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      roleId: staff.roleId,
      pin: staff.pin,
      status: staff.status
    });
    setIsEditing(true);
    setIsStaffDialogOpen(true);
  };

  const handleDeleteStaff = (staffId: string) => {
    setStaffMembers(prev => prev.filter(s => s.id !== staffId));
    toast('Staff member removed successfully');
  };

  const handleSaveStaff = () => {
    if (!staffForm.name || !staffForm.email || !staffForm.roleId || !staffForm.pin) {
      toast('Please fill in all required fields');
      return;
    }

    if (isEditing && selectedStaff) {
      setStaffMembers(prev => prev.map(s => 
        s.id === selectedStaff.id 
          ? { ...s, ...staffForm }
          : s
      ));
      toast('Staff member updated successfully');
    } else {
      const newStaff: ExtendedStaffMember = {
        id: Date.now().toString(),
        ...staffForm,
        isClockedIn: false,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setStaffMembers(prev => [...prev, newStaff]);
      toast('Staff member added successfully');
    }

    setIsStaffDialogOpen(false);
  };

  const handleAddRole = () => {
    setSelectedRole(null);
    setRoleForm({
      name: '',
      description: '',
      permissions: []
    });
    setIsEditing(false);
    setIsRoleDialogOpen(true);
  };

  const handleEditRole = (role: Role) => {
    if (!role.isCustom) {
      toast('Predefined roles cannot be edited. Create a custom role instead.');
      return;
    }
    setSelectedRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions]
    });
    setIsEditing(true);
    setIsRoleDialogOpen(true);
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (!role?.isCustom) {
      toast('Predefined roles cannot be deleted');
      return;
    }

    // Check if any staff members are using this role
    const staffUsingRole = staffMembers.some(s => s.roleId === roleId);
    if (staffUsingRole) {
      toast('Cannot delete role that is assigned to staff members');
      return;
    }

    setRoles(prev => prev.filter(r => r.id !== roleId));
    toast('Custom role deleted successfully');
  };

  const handleSaveRole = () => {
    if (!roleForm.name || !roleForm.description) {
      toast('Please fill in all required fields');
      return;
    }

    if (isEditing && selectedRole) {
      setRoles(prev => prev.map(r => 
        r.id === selectedRole.id 
          ? { ...r, name: roleForm.name, description: roleForm.description, permissions: roleForm.permissions }
          : r
      ));
      toast('Role updated successfully');
    } else {
      const newRole: Role = {
        id: `custom_${Date.now()}`,
        name: roleForm.name,
        description: roleForm.description,
        permissions: roleForm.permissions,
        isCustom: true
      };
      setRoles(prev => [...prev, newRole]);
      toast('Custom role created successfully');
    }

    setIsRoleDialogOpen(false);
  };

  const handlePermissionToggle = (permissionId: string) => {
    setRoleForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const handleRolePermissionToggle = (roleId: string, permissionId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (!role?.isCustom) {
      toast('Cannot modify permissions for predefined roles');
      return;
    }

    setRoles(prev => prev.map(r => 
      r.id === roleId 
        ? {
            ...r,
            permissions: r.permissions.includes(permissionId)
              ? r.permissions.filter(p => p !== permissionId)
              : [...r.permissions, permissionId]
          }
        : r
    ));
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
              <Users className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Staff Roles & Permissions</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage staff members, roles, and system permissions
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="staff" className="gap-2">
                  <Users className="h-4 w-4" />
                  Staff Management
                </TabsTrigger>
                <TabsTrigger value="roles" className="gap-2">
                  <Shield className="h-4 w-4" />
                  Roles & Permissions
                </TabsTrigger>
              </TabsList>

              {/* Staff Management Tab */}
              <TabsContent value="staff" className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Staff Members</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage staff accounts and role assignments
                    </p>
                  </div>
                  <Button onClick={handleAddStaff} className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    Add New Staff
                  </Button>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Clock Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {staffMembers.map((staff) => (
                          <TableRow key={staff.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{staff.name}</div>
                                <div className="text-sm text-muted-foreground">PIN: {staff.pin}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>{staff.email}</div>
                                <div className="text-muted-foreground">{staff.phone}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {getRoleName(staff.roleId)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={staff.status === 'active' ? 'default' : 'secondary'}
                                className={staff.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                              >
                                {staff.status === 'active' ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={staff.isClockedIn ? 'default' : 'outline'}
                                className={staff.isClockedIn ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' : ''}
                              >
                                {staff.isClockedIn ? 'Clocked In' : 'Clocked Out'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center gap-2 justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditStaff(staff)}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteStaff(staff.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Roles & Permissions Tab */}
              <TabsContent value="roles" className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">System Roles</h3>
                    <p className="text-sm text-muted-foreground">
                      Configure roles and their associated permissions
                    </p>
                  </div>
                  <Button onClick={handleAddRole} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Custom Role
                  </Button>
                </div>

                <div className="grid gap-6">
                  {roles.map((role) => (
                    <Card key={role.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <CardTitle className="flex items-center gap-2">
                              <Shield className="h-5 w-5" />
                              {role.name}
                            </CardTitle>
                            <Badge variant={role.isCustom ? 'outline' : 'default'}>
                              {role.isCustom ? 'Custom' : 'Predefined'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            {role.isCustom && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditRole(role)}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteRole(role.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{role.description}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {['sales', 'menu', 'staff', 'system', 'reports'].map((category) => {
                            const categoryPermissions = getPermissionsByCategory(category);
                            const hasPermissions = categoryPermissions.some(p => role.permissions.includes(p.id));
                            
                            if (!hasPermissions) return null;

                            return (
                              <div key={category}>
                                <h4 className="font-medium mb-2 capitalize">{category} Permissions</h4>
                                <div className="grid gap-2 md:grid-cols-2">
                                  {categoryPermissions
                                    .filter(p => role.permissions.includes(p.id))
                                    .map((permission) => (
                                      <div key={permission.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                                        <div>
                                          <div className="text-sm font-medium">{permission.name}</div>
                                          <div className="text-xs text-muted-foreground">{permission.description}</div>
                                        </div>
                                        {role.isCustom && (
                                          <Switch
                                            checked={role.permissions.includes(permission.id)}
                                            onCheckedChange={() => handleRolePermissionToggle(role.id, permission.id)}
                                          />
                                        )}
                                      </div>
                                    ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Add/Edit Staff Dialog */}
      <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Staff Member' : 'Add New Staff Member'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="staff-name">Full Name *</Label>
              <Input
                id="staff-name"
                value={staffForm.name}
                onChange={(e) => setStaffForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-email">Email *</Label>
              <Input
                id="staff-email"
                type="email"
                value={staffForm.email}
                onChange={(e) => setStaffForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="email@restaurant.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-phone">Phone</Label>
              <Input
                id="staff-phone"
                value={staffForm.phone}
                onChange={(e) => setStaffForm(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="(555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-role">Assigned Role *</Label>
              <Select 
                value={staffForm.roleId} 
                onValueChange={(value) => setStaffForm(prev => ({ ...prev, roleId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-pin">PIN Code *</Label>
              <Input
                id="staff-pin"
                value={staffForm.pin}
                onChange={(e) => setStaffForm(prev => ({ ...prev, pin: e.target.value }))}
                placeholder="4-digit PIN"
                maxLength={4}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="staff-status">Account Status</Label>
              <Switch
                id="staff-status"
                checked={staffForm.status === 'active'}
                onCheckedChange={(checked) => setStaffForm(prev => ({ 
                  ...prev, 
                  status: checked ? 'active' : 'inactive' 
                }))}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsStaffDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveStaff} className="flex-1">
                {isEditing ? 'Update' : 'Add'} Staff Member
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Custom Role' : 'Create Custom Role'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="role-name">Role Name *</Label>
                <Input
                  id="role-name"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter role name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role-description">Description *</Label>
                <Input
                  id="role-description"
                  value={roleForm.description}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe this role"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Select Permissions</h4>
              
              {['sales', 'menu', 'staff', 'system', 'reports'].map((category) => {
                const categoryPermissions = getPermissionsByCategory(category);
                
                return (
                  <div key={category} className="space-y-3">
                    <h5 className="font-medium capitalize text-sm">{category} Permissions</h5>
                    <div className="grid gap-3">
                      {categoryPermissions.map((permission) => (
                        <div key={permission.id} className="flex items-start space-x-3 p-3 border border-border rounded-lg">
                          <Checkbox
                            id={permission.id}
                            checked={roleForm.permissions.includes(permission.id)}
                            onCheckedChange={() => handlePermissionToggle(permission.id)}
                          />
                          <div className="flex-1">
                            <Label htmlFor={permission.id} className="cursor-pointer">
                              {permission.name}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-1">
                              {permission.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveRole} className="flex-1">
                {isEditing ? 'Update' : 'Create'} Role
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}