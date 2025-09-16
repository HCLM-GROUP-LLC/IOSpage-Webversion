import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft,
  Save,
  Undo,
  Redo,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Download,
  Upload,
  Grid,
  Move,
  RotateCw,
  Trash2,
  Copy,
  Lock,
  Unlock,
  AlignCenter,
  AlignLeft,
  AlignRight,
  DistributeHorizontally,
  DistributeVertically,
  Square,
  Circle,
  Minus,
  Bath,
  Wine,
  Users,
  MapPin,
  Type,
  X,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface LayoutItem {
  id: string;
  type: 'table-round' | 'table-square' | 'booth' | 'wall' | 'restroom' | 'bar' | 'custom' | 'label';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  name: string;
  capacity?: number;
  status?: 'available' | 'occupied' | 'reserved' | 'needs-cleaning';
  tableNumber?: string;
  locked: boolean;
  layer: number;
  color?: string;
}

interface HistoryState {
  items: LayoutItem[];
  selectedIds: string[];
}

interface RestaurantLayoutEditorProps {
  onBack: () => void;
  onSave?: (layout: LayoutItem[]) => void;
  initialLayout?: LayoutItem[];
}

const GRID_SIZE = 20;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

const TOOLBAR_ITEMS = [
  { id: 'table-round', icon: Circle, label: 'Round Table', defaultSize: { width: 60, height: 60 }, color: '#f3f4f6' },
  { id: 'table-square', icon: Square, label: 'Square Table', defaultSize: { width: 60, height: 60 }, color: '#f3f4f6' },
  { id: 'booth', icon: Users, label: 'Booth', defaultSize: { width: 80, height: 40 }, color: '#e5e7eb' },
  { id: 'wall', icon: Minus, label: 'Wall', defaultSize: { width: 100, height: 10 }, color: '#9ca3af' },
  { id: 'restroom', icon: Bath, label: 'Restroom', defaultSize: { width: 50, height: 50 }, color: '#d1d5db' },
  { id: 'bar', icon: Wine, label: 'Bar Counter', defaultSize: { width: 120, height: 30 }, color: '#f9fafb' },
  { id: 'custom', icon: MapPin, label: 'Custom Area', defaultSize: { width: 60, height: 60 }, color: '#f3f4f6' },
  { id: 'label', icon: Type, label: 'Text Label', defaultSize: { width: 80, height: 20 }, color: '#ffffff' }
];

export function RestaurantLayoutEditor({ onBack, onSave, initialLayout = [] }: RestaurantLayoutEditorProps) {
  const [items, setItems] = useState<LayoutItem[]>(initialLayout);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryState[]>([{ items: initialLayout, selectedIds: [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [draggedToolbarItem, setDraggedToolbarItem] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [snapToObjects, setSnapToObjects] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [propertiesPanelOpen, setPropertiesPanelOpen] = useState(true);
  const [canvasSize] = useState({ width: 1200, height: 800 });
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  // Generate unique ID
  const generateId = () => `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Snap to grid helper
  const snapToGridCoord = useCallback((coord: number) => {
    if (!snapToGrid) return coord;
    return Math.round(coord / GRID_SIZE) * GRID_SIZE;
  }, [snapToGrid]);

  // Add to history
  const addToHistory = useCallback((newItems: LayoutItem[], newSelectedIds: string[] = []) => {
    const newState = { items: [...newItems], selectedIds: [...newSelectedIds] };
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newState);
      return newHistory.slice(-50); // Keep last 50 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const state = history[newIndex];
      setItems(state.items);
      setSelectedIds(state.selectedIds);
      setHistoryIndex(newIndex);
      toast('Undone');
    }
  }, [history, historyIndex]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const state = history[newIndex];
      setItems(state.items);
      setSelectedIds(state.selectedIds);
      setHistoryIndex(newIndex);
      toast('Redone');
    }
  }, [history, historyIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return; // Don't interfere with input fields

      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && (e.key === 'Z' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        handleDuplicate();
      } else if (e.key === 'Escape') {
        setSelectedIds([]);
      }

      // Arrow key nudging
      if (selectedIds.length > 0 && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const nudgeDistance = e.shiftKey ? 10 : 1;
        const deltaX = e.key === 'ArrowLeft' ? -nudgeDistance : e.key === 'ArrowRight' ? nudgeDistance : 0;
        const deltaY = e.key === 'ArrowUp' ? -nudgeDistance : e.key === 'ArrowDown' ? nudgeDistance : 0;
        
        const newItems = items.map(item => 
          selectedIds.includes(item.id) 
            ? { ...item, x: item.x + deltaX, y: item.y + deltaY }
            : item
        );
        setItems(newItems);
        addToHistory(newItems, selectedIds);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, items, handleUndo, handleRedo]);

  // Mouse position tracking
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    setMousePosition({ x: Math.round(x), y: Math.round(y) });
  }, [zoom]);

  // Handle toolbar drag start
  const handleToolbarDragStart = (itemType: string) => {
    setDraggedToolbarItem(itemType);
  };

  // Handle canvas drop
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedToolbarItem || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = snapToGridCoord((e.clientX - rect.left) / zoom);
    const y = snapToGridCoord((e.clientY - rect.top) / zoom);

    const toolbarItem = TOOLBAR_ITEMS.find(item => item.id === draggedToolbarItem);
    if (!toolbarItem) return;

    const newItem: LayoutItem = {
      id: generateId(),
      type: draggedToolbarItem as any,
      x: Math.max(0, x - toolbarItem.defaultSize.width / 2),
      y: Math.max(0, y - toolbarItem.defaultSize.height / 2),
      width: toolbarItem.defaultSize.width,
      height: toolbarItem.defaultSize.height,
      rotation: 0,
      name: `${toolbarItem.label} ${items.length + 1}`,
      capacity: draggedToolbarItem.includes('table') ? 4 : undefined,
      tableNumber: draggedToolbarItem.includes('table') ? `T${items.length + 1}` : undefined,
      locked: false,
      layer: Math.max(...items.map(i => i.layer), 0) + 1,
      color: toolbarItem.color
    };

    const newItems = [...items, newItem];
    setItems(newItems);
    setSelectedIds([newItem.id]);
    addToHistory(newItems, [newItem.id]);
    setDraggedToolbarItem(null);
    toast(`${toolbarItem.label} added`);
  }, [draggedToolbarItem, items, zoom, snapToGridCoord, addToHistory]);

  // Handle item selection
  const handleItemClick = useCallback((itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (e.shiftKey) {
      // Multi-select
      setSelectedIds(prev => 
        prev.includes(itemId) 
          ? prev.filter(id => id !== itemId)
          : [...prev, itemId]
      );
    } else {
      setSelectedIds([itemId]);
    }
  }, []);

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedIds([]);
    }
  }, []);

  // Handle item deletion
  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    
    const newItems = items.filter(item => !selectedIds.includes(item.id));
    setItems(newItems);
    addToHistory(newItems, []);
    setSelectedIds([]);
    
    toast(`Deleted ${selectedIds.length} item${selectedIds.length > 1 ? 's' : ''} - Undo`, {
      action: {
        label: 'Undo',
        onClick: handleUndo
      },
      duration: 5000
    });
  }, [selectedIds, items, addToHistory, handleUndo]);

  // Handle duplication
  const handleDuplicate = useCallback(() => {
    if (selectedIds.length === 0) return;

    const itemsToDuplicate = items.filter(item => selectedIds.includes(item.id));
    const duplicatedItems = itemsToDuplicate.map(item => ({
      ...item,
      id: generateId(),
      x: item.x + 20,
      y: item.y + 20,
      name: `${item.name} Copy`
    }));

    const newItems = [...items, ...duplicatedItems];
    const newSelectedIds = duplicatedItems.map(item => item.id);
    
    setItems(newItems);
    setSelectedIds(newSelectedIds);
    addToHistory(newItems, newSelectedIds);
    toast(`Duplicated ${duplicatedItems.length} item${duplicatedItems.length > 1 ? 's' : ''}`);
  }, [selectedIds, items, addToHistory]);

  // Handle property update
  const handlePropertyUpdate = useCallback((itemId: string, updates: Partial<LayoutItem>) => {
    const newItems = items.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    );
    setItems(newItems);
    addToHistory(newItems, selectedIds);
  }, [items, selectedIds, addToHistory]);

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  const handleZoomReset = () => setZoom(1);

  // Clear all
  const handleClearAll = () => {
    if (items.length === 0) return;
    setItems([]);
    setSelectedIds([]);
    addToHistory([], []);
    toast('Layout cleared - Undo', {
      action: {
        label: 'Undo',
        onClick: handleUndo
      },
      duration: 5000
    });
  };

  // Save layout
  const handleSave = useCallback(() => {
    onSave?.(items);
    setLastSaved(new Date());
    toast('Layout saved successfully!');
  }, [items, onSave]);

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      if (items.length > 0) {
        setIsAutoSaving(true);
        // Simulate auto-save
        setTimeout(() => {
          setIsAutoSaving(false);
          setLastSaved(new Date());
        }, 500);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [items]);

  // Get selected items
  const selectedItems = useMemo(() => 
    items.filter(item => selectedIds.includes(item.id)),
    [items, selectedIds]
  );

  // Get selection bounds
  const selectionBounds = useMemo(() => {
    if (selectedItems.length === 0) return null;
    
    const bounds = selectedItems.reduce((acc, item) => ({
      minX: Math.min(acc.minX, item.x),
      minY: Math.min(acc.minY, item.y),
      maxX: Math.max(acc.maxX, item.x + item.width),
      maxY: Math.max(acc.maxY, item.y + item.height)
    }), {
      minX: Infinity,
      minY: Infinity,
      maxX: -Infinity,
      maxY: -Infinity
    });

    return {
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.maxX - bounds.minX,
      height: bounds.maxY - bounds.minY
    };
  }, [selectedItems]);

  const renderItem = (item: LayoutItem) => {
    const toolbarItem = TOOLBAR_ITEMS.find(t => t.id === item.type);
    const Icon = toolbarItem?.icon || Square;
    const isSelected = selectedIds.includes(item.id);

    return (
      <div
        key={item.id}
        className={`absolute cursor-pointer select-none transition-all ${
          isSelected 
            ? 'ring-2 ring-primary ring-offset-1 shadow-lg' 
            : 'hover:ring-1 hover:ring-primary/50'
        } ${item.locked ? 'opacity-75' : ''}`}
        style={{
          left: item.x * zoom,
          top: item.y * zoom,
          width: item.width * zoom,
          height: item.height * zoom,
          transform: `rotate(${item.rotation}deg)`,
          backgroundColor: item.color,
          border: '1px solid #d1d5db',
          borderRadius: '4px',
          zIndex: item.layer
        }}
        onClick={(e) => handleItemClick(item.id, e)}
        onMouseDown={(e) => {
          if (item.locked) return;
          setIsDragging(true);
          setDragStart({ x: e.clientX, y: e.clientY });
        }}
      >
        <div className="w-full h-full flex items-center justify-center">
          <Icon className="text-muted-foreground" style={{ fontSize: Math.min(item.width, item.height) * 0.3 * zoom }} />
        </div>
        
        {/* Item label */}
        <div className="absolute -bottom-6 left-0 text-xs text-muted-foreground whitespace-nowrap">
          {item.name}
        </div>

        {/* Delete button for selected items */}
        {isSelected && (
          <button
            className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90 transition-colors z-10"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteSelected();
            }}
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Top Action Bar */}
      <div className="border-b border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSave}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Layout
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleUndo}
              disabled={historyIndex === 0}
            >
              <Undo className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRedo}
              disabled={historyIndex === history.length - 1}
            >
              <Redo className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleClearAll}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label className="text-sm">Grid</Label>
              <Switch checked={showGrid} onCheckedChange={setShowGrid} />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Snap</Label>
              <Switch checked={snapToGrid} onCheckedChange={setSnapToGrid} />
            </div>
            <Separator orientation="vertical" className="h-6" />
            <span className="text-sm text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <Button variant="outline" size="sm" onClick={handleZoomOut}>
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleZoomIn}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleZoomReset}>
              Fit
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Toolbar */}
        <div className="w-64 border-r border-border bg-card p-4 overflow-y-auto">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-3">Layout Tools</h3>
              <div className="space-y-2">
                {TOOLBAR_ITEMS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.id}
                      className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-grab hover:border-primary/60 transition-colors active:cursor-grabbing"
                      draggable
                      onDragStart={() => handleToolbarDragStart(tool.id)}
                    >
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center border"
                        style={{ backgroundColor: tool.color }}
                      >
                        <Icon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <span className="font-medium text-sm">{tool.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedItems.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" onClick={handleDuplicate} className="w-full justify-start">
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleDeleteSelected} className="w-full justify-start">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col">
          <div 
            ref={canvasRef}
            className="flex-1 relative overflow-auto bg-muted/20"
            style={{
              backgroundImage: showGrid ? `
                radial-gradient(circle, #d1d5db 1px, transparent 1px)
              ` : 'none',
              backgroundSize: `${GRID_SIZE * zoom}px ${GRID_SIZE * zoom}px`
            }}
            onDrop={handleCanvasDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={handleCanvasClick}
            onMouseMove={handleMouseMove}
          >
            <div 
              className="relative"
              style={{ 
                width: canvasSize.width * zoom,
                height: canvasSize.height * zoom,
                minWidth: '100%',
                minHeight: '100%'
              }}
            >
              {/* Render all items */}
              {items.map(renderItem)}

              {/* Selection bounds */}
              {selectionBounds && selectedItems.length > 1 && (
                <div
                  className="absolute border-2 border-primary border-dashed pointer-events-none"
                  style={{
                    left: selectionBounds.x * zoom,
                    top: selectionBounds.y * zoom,
                    width: selectionBounds.width * zoom,
                    height: selectionBounds.height * zoom
                  }}
                />
              )}
            </div>
          </div>

          {/* Bottom Helper Bar */}
          <div className="border-t border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Mouse: {mousePosition.x}, {mousePosition.y}</span>
                <span>Items: {items.length}</span>
                <span>Selected: {selectedIds.length}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {isAutoSaving ? (
                  <span>Saving...</span>
                ) : lastSaved ? (
                  <span>Saved {lastSaved.toLocaleTimeString()}</span>
                ) : null}
                <span>Use Shift+Drag for multi-select • Cmd/Ctrl+Z to undo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Properties Panel */}
        <div className={`transition-all duration-300 ${propertiesPanelOpen ? 'w-80' : 'w-0'} border-l border-border bg-card overflow-hidden`}>
          <div className="p-4 w-80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Properties</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setPropertiesPanelOpen(false)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {selectedItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">Select an item to edit properties</p>
            ) : selectedItems.length === 1 ? (
              <div className="space-y-4">
                {(() => {
                  const item = selectedItems[0];
                  return (
                    <>
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input
                          value={item.name}
                          onChange={(e) => handlePropertyUpdate(item.id, { name: e.target.value })}
                        />
                      </div>

                      {item.tableNumber && (
                        <div className="space-y-2">
                          <Label>Table Number</Label>
                          <Input
                            value={item.tableNumber}
                            onChange={(e) => handlePropertyUpdate(item.id, { tableNumber: e.target.value })}
                          />
                        </div>
                      )}

                      {item.capacity && (
                        <div className="space-y-2">
                          <Label>Capacity</Label>
                          <Input
                            type="number"
                            value={item.capacity}
                            onChange={(e) => handlePropertyUpdate(item.id, { capacity: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-2">
                          <Label>Width</Label>
                          <Input
                            type="number"
                            value={item.width}
                            onChange={(e) => handlePropertyUpdate(item.id, { width: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Height</Label>
                          <Input
                            type="number"
                            value={item.height}
                            onChange={(e) => handlePropertyUpdate(item.id, { height: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Rotation (degrees)</Label>
                        <Input
                          type="number"
                          value={item.rotation}
                          onChange={(e) => handlePropertyUpdate(item.id, { rotation: parseInt(e.target.value) || 0 })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                          value={item.status || 'available'}
                          onValueChange={(value) => handlePropertyUpdate(item.id, { status: value as any })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="occupied">Occupied</SelectItem>
                            <SelectItem value="reserved">Reserved</SelectItem>
                            <SelectItem value="needs-cleaning">Needs Cleaning</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center justify-between">
                        <Label>Locked</Label>
                        <Switch
                          checked={item.locked}
                          onCheckedChange={(checked) => handlePropertyUpdate(item.id, { locked: checked })}
                        />
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleDuplicate}
                          className="w-full"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicate
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={handleDeleteSelected}
                          className="w-full"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedItems.length} items selected
                </p>
                
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleDuplicate}
                    className="w-full"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate All
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleDeleteSelected}
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete All
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Properties Panel Toggle (when closed) */}
        {!propertiesPanelOpen && (
          <div className="border-l border-border bg-card">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setPropertiesPanelOpen(true)}
              className="h-full px-2"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}