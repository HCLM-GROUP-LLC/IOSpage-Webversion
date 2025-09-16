import { useState, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { toast } from 'sonner@2.0.3';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Download,
  FileText,
  Calendar,
  Filter,
  BarChart3
} from 'lucide-react';
import { StaffMember } from './StaffAuthDialog';

interface ReportsAnalyticsProps {
  staffMembers: StaffMember[];
  currentStaff: StaffMember | null;
}

// Mock data for analytics
const mockSalesData = [
  { date: '2024-01-01', sales: 2400, orders: 24, customers: 18 },
  { date: '2024-01-02', sales: 3200, orders: 32, customers: 28 },
  { date: '2024-01-03', sales: 2800, orders: 28, customers: 22 },
  { date: '2024-01-04', sales: 3600, orders: 36, customers: 32 },
  { date: '2024-01-05', sales: 4200, orders: 42, customers: 38 },
  { date: '2024-01-06', sales: 3800, orders: 38, customers: 34 },
  { date: '2024-01-07', sales: 4500, orders: 45, customers: 41 },
];

const mockStaffPerformance = [
  { name: 'John Smith', sales: 12500, orders: 125, avgOrderValue: 100 },
  { name: 'Sarah Johnson', sales: 9800, orders: 98, avgOrderValue: 100 },
  { name: 'Mike Chen', sales: 8600, orders: 86, avgOrderValue: 100 },
  { name: 'Emma Davis', sales: 11200, orders: 112, avgOrderValue: 100 },
];

const mockProductSales = [
  { name: 'Burgers', sales: 8500, quantity: 85, category: 'Main Course' },
  { name: 'Pizza', sales: 7200, quantity: 72, category: 'Main Course' },
  { name: 'Salads', sales: 3400, quantity: 34, category: 'Appetizer' },
  { name: 'Beverages', sales: 2100, quantity: 210, category: 'Drinks' },
  { name: 'Desserts', sales: 1800, quantity: 36, category: 'Dessert' },
];

const mockCategoryData = [
  { name: 'Main Course', value: 45, color: '#030213' },
  { name: 'Appetizers', value: 20, color: '#4a4a4a' },
  { name: 'Drinks', value: 25, color: '#7a7a7a' },
  { name: 'Desserts', value: 10, color: '#adadad' },
];

export function ReportsAnalyticsContent({ staffMembers, currentStaff }: ReportsAnalyticsProps) {
  const [dateRange, setDateRange] = useState({
    from: '2024-01-01',
    to: '2024-01-07'
  });
  const [selectedStaff, setSelectedStaff] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Calculate KPI data
  const kpiData = useMemo(() => {
    const totalSales = mockSalesData.reduce((sum, day) => sum + day.sales, 0);
    const totalOrders = mockSalesData.reduce((sum, day) => sum + day.orders, 0);
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    const topSellingItem = mockProductSales.reduce((top, item) => 
      item.sales > top.sales ? item : top, mockProductSales[0]
    );
    
    return {
      totalSales,
      avgOrderValue,
      netRevenue: totalSales * 0.85, // Assuming 15% costs
      topSellingItem: topSellingItem.name
    };
  }, []);

  const handleExport = (format: 'csv' | 'pdf') => {
    toast(`Exporting analytics data as ${format.toUpperCase()}...`);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Reports & Analytics</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Track performance and analyze business metrics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="date-from" className="text-sm">From:</Label>
                <Input
                  id="date-from"
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                  className="w-36"
                />
                <Label htmlFor="date-to" className="text-sm">To:</Label>
                <Input
                  id="date-to"
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                  className="w-36"
                />
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="p-6 border-b border-border bg-card">
          <div className="grid grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Total Sales
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-semibold">{formatCurrency(kpiData.totalSales)}</div>
                <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800 hover:bg-green-100">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.3%
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Top Selling Item
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-semibold">{kpiData.topSellingItem}</div>
                <p className="text-sm text-muted-foreground mt-2">85 units sold</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Avg Order Value
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-semibold">{formatCurrency(kpiData.avgOrderValue)}</div>
                <Badge variant="secondary" className="mt-2 bg-blue-100 text-blue-800 hover:bg-blue-100">
                  +5.7%
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Net Revenue
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-semibold">{formatCurrency(kpiData.netRevenue)}</div>
                <p className="text-sm text-muted-foreground mt-2">After costs</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Charts Section */}
        <div className="flex-1 flex">
          {/* Main Charts Area */}
          <div className="flex-1 p-6">
            <Tabs defaultValue="sales-overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="sales-overview">Sales Overview</TabsTrigger>
                <TabsTrigger value="performance-by-staff">Performance by Staff</TabsTrigger>
                <TabsTrigger value="product-sales">Product Sales</TabsTrigger>
              </TabsList>

              <TabsContent value="sales-overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Sales Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={mockSalesData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#666"
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        />
                        <YAxis stroke="#666" tick={{ fontSize: 12 }} />
                        <Tooltip 
                          formatter={(value, name) => [
                            name === 'sales' ? formatCurrency(value as number) : value, 
                            name === 'sales' ? 'Sales' : name === 'orders' ? 'Orders' : 'Customers'
                          ]}
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="sales" 
                          stroke="#030213" 
                          strokeWidth={2}
                          dot={{ fill: '#030213', strokeWidth: 2, r: 4 }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="orders" 
                          stroke="#666" 
                          strokeWidth={2}
                          dot={{ fill: '#666', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="performance-by-staff" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Staff Performance Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={mockStaffPerformance}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="name" stroke="#666" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#666" tick={{ fontSize: 12 }} />
                        <Tooltip 
                          formatter={(value, name) => [
                            name === 'sales' ? formatCurrency(value as number) : value,
                            name === 'sales' ? 'Sales' : name === 'orders' ? 'Orders' : 'Avg Order Value'
                          ]}
                        />
                        <Bar dataKey="sales" fill="#030213" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="product-sales" className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Product Sales Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={mockProductSales} layout="horizontal">
                          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                          <XAxis type="number" stroke="#666" tick={{ fontSize: 12 }} />
                          <YAxis dataKey="name" type="category" stroke="#666" tick={{ fontSize: 12 }} width={80} />
                          <Tooltip formatter={(value) => [formatCurrency(value as number), 'Sales']} />
                          <Bar dataKey="sales" fill="#030213" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Sales by Category</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={mockCategoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {mockCategoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Filters Panel */}
          <div className="w-80 border-l border-border bg-card p-6 space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-5 w-5" />
              <h3 className="font-semibold">Quick Filters</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Staff Member</Label>
                <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Staff</SelectItem>
                    {staffMembers.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="main-course">Main Course</SelectItem>
                    <SelectItem value="appetizers">Appetizers</SelectItem>
                    <SelectItem value="drinks">Drinks</SelectItem>
                    <SelectItem value="desserts">Desserts</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Quick Periods</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => toast('Filter applied: Today')}>
                    Today
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => toast('Filter applied: Week')}>
                    This Week
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => toast('Filter applied: Month')}>
                    This Month
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => toast('Filter applied: Year')}>
                    This Year
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Period:</span>
                    <span>7 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Orders:</span>
                    <span>265</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Daily Sales:</span>
                    <span>{formatCurrency(kpiData.totalSales / 7)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Export Section */}
        <div className="border-t border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              <span className="font-medium">Export Options</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleExport('csv')}>
                <FileText className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('pdf')}>
                <FileText className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}