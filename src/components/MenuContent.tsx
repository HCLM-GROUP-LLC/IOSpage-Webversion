import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { menuItems as initialMenuItems, menuCategories, allergenLabels, MenuItem, MenuCategory } from '../data/menuData';
import { toast } from 'sonner@2.0.3';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Eye, 
  AlertTriangle,
  DollarSign,
  Clock,
  Lock,
  Image,
  Upload
} from 'lucide-react';



interface MenuContentProps {
  currentStaff: {
    name: string;
    role: string;
  };
}

export function MenuContent({ currentStaff }: MenuContentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [viewMode, setViewMode] = useState<'browse' | 'details' | 'edit'>('browse');
  const [showUnavailable, setShowUnavailable] = useState(false);

  // Permission check
  const canEdit = currentStaff.role === 'Manager' || currentStaff.role === 'Admin';



  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesAvailability = showUnavailable || item.isAvailable;
    
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const handleItemClick = (item: MenuItem) => {
    setSelectedItem(item);
    setViewMode('details');
  };

  const handleEditClick = (item: MenuItem) => {
    if (!canEdit) {
      toast('Access denied - Only managers can edit menu items');
      return;
    }
    setEditingItem({ ...item });
    setViewMode('edit');
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    
    setMenuItems(prev => prev.map(item => 
      item.id === editingItem.id ? editingItem : item
    ));
    
    toast(`Updated ${editingItem.name}`);
    setViewMode('browse');
    setEditingItem(null);
  };

  const handleToggleAvailability = (itemId: string) => {
    if (!canEdit) {
      toast('Access denied - Only managers can modify item availability');
      return;
    }
    
    setMenuItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newStatus = !item.isAvailable;
        toast(`${item.name} is now ${newStatus ? 'available' : 'unavailable'}`);
        return { ...item, isAvailable: newStatus };
      }
      return item;
    }));
  };

  const renderBrowseView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>Menu</h1>
          <p className="text-muted-foreground">Browse and manage restaurant menu items</p>
        </div>
        {canEdit && (
          <Button>
            <Plus size={16} className="mr-2" />
            Add Item
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search menu items, names, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Switch
            checked={showUnavailable}
            onCheckedChange={setShowUnavailable}
          />
          <Label>Show Unavailable</Label>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedCategory('all')}
          className="whitespace-nowrap"
        >
          All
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

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className={`cursor-pointer hover:shadow-md transition-shadow ${!item.isAvailable ? 'opacity-60' : ''}`}>
            <CardContent className="p-0">
              {/* Image */}
              <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
                {item.image ? (
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <Image size={48} className="text-muted-foreground" />
                  </div>
                )}
                {!item.isAvailable && (
                  <div className="absolute top-2 right-2">
                    <Badge variant="destructive">Unavailable</Badge>
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.nameEn}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">${item.price.toFixed(2)}</span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.description}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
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

                <div className="flex items-center justify-between">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleItemClick(item)}
                  >
                    <Eye size={14} className="mr-1" />
                    View Details
                  </Button>
                  
                  <div className="flex gap-1">
                    {canEdit && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditClick(item)}
                        >
                          <Edit3 size={14} />
                        </Button>
                        <Button
                          variant={item.isAvailable ? "destructive" : "default"}
                          size="sm"
                          onClick={() => handleToggleAvailability(item.id)}
                        >
                          {item.isAvailable ? 'Disable' : 'Enable'}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No matching menu items found</p>
        </div>
      )}
    </div>
  );

  const renderDetailsView = () => {
    if (!selectedItem) return null;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setViewMode('browse')}>
            ← Back to Menu
          </Button>
          {canEdit && (
            <Button onClick={() => handleEditClick(selectedItem)}>
              <Edit3 size={16} className="mr-2" />
              Edit Item
            </Button>
          )}
        </div>

        {/* Item Details */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Image */}
                <div className="w-full h-64 rounded-lg overflow-hidden">
                  {selectedItem.image ? (
                    <ImageWithFallback
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Image size={64} className="text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1>{selectedItem.name}</h1>
                    {!selectedItem.isAvailable && (
                      <Badge variant="destructive">Unavailable</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground text-lg">{selectedItem.nameEn}</p>
                </div>

                <div>
                  <h3 className="mb-2">Description</h3>
                  <p className="text-muted-foreground">{selectedItem.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <DollarSign size={20} className="text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="font-semibold">${selectedItem.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={20} className="text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Prep Time</p>
                      <p className="font-semibold">{selectedItem.preparationTime} min</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Allergens */}
                {selectedItem.allergens.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-amber-500" />
                      Allergen Information
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.allergens.map((allergen) => (
                        <Badge key={allergen} variant="outline" className="border-amber-300 text-amber-700">
                          {allergenLabels[allergen] || allergen}
                        </Badge>
                      ))}
                    </div>
                    <Alert className="mt-3">
                      <AlertTriangle size={16} />
                      <AlertDescription>
                        请告知客人此菜品包含上述过敏원成分
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                {/* Ingredients */}
                <div>
                  <h3 className="mb-3">Main Ingredients</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.ingredients.map((ingredient) => (
                      <Badge key={ingredient} variant="secondary">
                        {ingredient}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <h3 className="mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderEditView = () => {
    if (!editingItem || !canEdit) return null;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setViewMode('browse')}>
            ← Cancel Edit
          </Button>
          <Button onClick={handleSaveEdit}>
            Save Changes
          </Button>
        </div>

        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Edit Menu Item</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                {/* Image Upload */}
                <div>
                  <Label>Menu Item Image</Label>
                  <div className="w-full h-48 rounded-lg overflow-hidden border-2 border-dashed border-muted-foreground/25 relative">
                    {editingItem.image ? (
                      <div className="relative w-full h-full">
                        <ImageWithFallback
                          src={editingItem.image}
                          alt={editingItem.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setEditingItem({...editingItem, image: ''})}
                          >
                            Remove Image
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                        <Upload size={32} className="mb-2" />
                        <p className="text-sm">No image uploaded</p>
                        <p className="text-xs text-center px-4">Only managers can edit images</p>
                      </div>
                    )}
                  </div>
                  <Input
                    placeholder="Image URL (paste image link here)"
                    value={editingItem.image || ''}
                    onChange={(e) => setEditingItem({...editingItem, image: e.target.value})}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Item Name</Label>
                  <Input
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                  />
                </div>
                
                <div>
                  <Label>English Name</Label>
                  <Input
                    value={editingItem.nameEn}
                    onChange={(e) => setEditingItem({...editingItem, nameEn: e.target.value})}
                  />
                </div>

                <div>
                  <Label>Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({...editingItem, price: parseFloat(e.target.value) || 0})}
                  />
                </div>

                <div>
                  <Label>Preparation Time (minutes)</Label>
                  <Input
                    type="number"
                    value={editingItem.preparationTime}
                    onChange={(e) => setEditingItem({...editingItem, preparationTime: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Item Status</Label>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={editingItem.isAvailable}
                      onCheckedChange={(checked) => setEditingItem({...editingItem, isAvailable: checked})}
                    />
                    <span className={editingItem.isAvailable ? 'text-green-600' : 'text-red-600'}>
                      {editingItem.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>

                <Alert>
                  <Lock size={16} />
                  <AlertDescription>
                    Price adjustments and inventory changes will take effect immediately. Please proceed with caution.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="flex-1 h-full overflow-auto">
      <div className="p-8">
        {viewMode === 'browse' && renderBrowseView()}
        {viewMode === 'details' && renderDetailsView()}
        {viewMode === 'edit' && renderEditView()}
      </div>
    </div>
  );
}