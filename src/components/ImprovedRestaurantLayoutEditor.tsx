import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft,
  Save,
  Undo,
  Redo,
  RotateCcw,
  Square,
  Circle,
  Minus,
  Bath,
  Wine,
  Users,
  MapPin,
  Type,
  X,
  Move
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
  tableNumber?: string;
  color: string;
}

interface HistoryState {
  items: LayoutItem[];
  selectedIds: string[];
}

interface ImprovedRestaurantLayoutEditorProps {
  onBack: () => void;
  onSave?: (layout: LayoutItem[]) => void;
  initialLayout?: LayoutItem[];
}

const GRID_SIZE = 20;
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 700;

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

export function ImprovedRestaurantLayoutEditor({ onBack, onSave, initialLayout = [] }: ImprovedRestaurantLayoutEditorProps) {
  const [items, setItems] = useState<LayoutItem[]>(initialLayout);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryState[]>([{ items: initialLayout, selectedIds: [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [draggedToolbarItem, setDraggedToolbarItem] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<{ x: number; y: number } | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [lastMouseMoveTime, setLastMouseMoveTime] = useState(0);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Generate unique ID - memoized to prevent recreation
  const generateId = useCallback(() => `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, []);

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

  // Handle delete selected - wrapped in useCallback to stabilize
  const handleDeleteSelectedStable = useCallback(() => {
    if (selectedIds.length === 0) return;
    
    const newItems = items.filter(item => !selectedIds.includes(item.id));
    setItems(newItems);
    addToHistory(newItems, []);
    setSelectedIds([]);
    
    toast(`Deleted ${selectedIds.length} item${selectedIds.length > 1 ? 's' : ''}`, {
      action: {
        label: 'Undo',
        onClick: handleUndo
      },
      duration: 5000
    });
  }, [selectedIds, items, addToHistory, handleUndo]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && (e.key === 'Z' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelectedStable();
        }
      } else if (e.key === 'Escape') {
        setSelectedIds([]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, handleUndo, handleRedo, handleDeleteSelectedStable]);

  // Handle toolbar drag start - wrapped in useCallback to stabilize
  const handleToolbarDragStart = useCallback((e: React.DragEvent, itemType: string) => {
    setDraggedToolbarItem(itemType);
    e.dataTransfer.effectAllowed = 'copy';
  }, []);

  // Handle canvas drop
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedToolbarItem || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = snapToGridCoord(e.clientX - rect.left);
    const y = snapToGridCoord(e.clientY - rect.top);

    const toolbarItem = TOOLBAR_ITEMS.find(item => item.id === draggedToolbarItem);
    if (!toolbarItem) return;

    const newItem: LayoutItem = {
      id: generateId(),
      type: draggedToolbarItem as any,
      x: Math.max(0, Math.min(x - toolbarItem.defaultSize.width / 2, CANVAS_WIDTH - toolbarItem.defaultSize.width)),
      y: Math.max(0, Math.min(y - toolbarItem.defaultSize.height / 2, CANVAS_HEIGHT - toolbarItem.defaultSize.height)),
      width: toolbarItem.defaultSize.width,
      height: toolbarItem.defaultSize.height,
      rotation: 0,
      name: `${toolbarItem.label} ${items.length + 1}`,
      capacity: draggedToolbarItem.includes('table') ? 4 : undefined,
      tableNumber: draggedToolbarItem.includes('table') ? `T${items.length + 1}` : undefined,
      color: toolbarItem.color
    };

    const newItems = [...items, newItem];
    setItems(newItems);
    setSelectedIds([newItem.id]);
    addToHistory(newItems, [newItem.id]);
    setDraggedToolbarItem(null);
    toast(`${toolbarItem.label} added`);
  }, [draggedToolbarItem, items, snapToGridCoord, addToHistory, generateId]);

  // Handle item mouse down (start dragging)
  const handleItemMouseDown = useCallback((e: React.MouseEvent, itemId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedIds.includes(itemId)) {
      if (e.shiftKey) {
        setSelectedIds(prev => [...prev, itemId]);
      } else {
        setSelectedIds([itemId]);
      }
    }

    const item = items.find(i => i.id === itemId);
    if (!item) return;

    setIsDragging(true);
    setDragOffset({
      x: e.clientX - item.x,
      y: e.clientY - item.y
    });
  }, [selectedIds, items]);

  // Handle mouse move (during drag) - throttled for performance
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = Date.now();
    if (now - lastMouseMoveTime < 16) return; // Throttle to ~60fps
    setLastMouseMoveTime(now);

    if (isDragging && selectedIds.length > 0) {
      const newItems = items.map(item => {
        if (selectedIds.includes(item.id)) {
          const newX = snapToGridCoord(e.clientX - dragOffset.x);
          const newY = snapToGridCoord(e.clientY - dragOffset.y);
          return {
            ...item,
            x: Math.max(0, Math.min(newX, CANVAS_WIDTH - item.width)),
            y: Math.max(0, Math.min(newY, CANVAS_HEIGHT - item.height))
          };
        }
        return item;
      });
      setItems(newItems);
    }

    // Handle selection box
    if (isSelecting && selectionStart) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        
        setSelectionBox({
          x: Math.min(selectionStart.x, currentX),
          y: Math.min(selectionStart.y, currentY),
          width: Math.abs(currentX - selectionStart.x),
          height: Math.abs(currentY - selectionStart.y)
        });
      }
    }
  }, [isDragging, selectedIds, items, dragOffset, snapToGridCoord, isSelecting, selectionStart, lastMouseMoveTime]);

  // Handle mouse up (end drag)
  const handleMouseUp = useCallback(() => {
    if (isDragging && selectedIds.length > 0) {
      addToHistory(items, selectedIds);
    }
    setIsDragging(false);

    if (isSelecting && selectionBox) {
      // Select items within selection box
      const selectedItemIds = items
        .filter(item => 
          item.x >= selectionBox.x && 
          item.y >= selectionBox.y &&
          item.x + item.width <= selectionBox.x + selectionBox.width &&
          item.y + item.height <= selectionBox.y + selectionBox.height
        )
        .map(item => item.id);
      
      setSelectedIds(selectedItemIds);
      setIsSelecting(false);
      setSelectionBox(null);
      setSelectionStart(null);
    }
  }, [isDragging, selectedIds, items, addToHistory, isSelecting, selectionBox]);

  // Handle canvas mouse down (start selection)
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current && !e.shiftKey) {
      setSelectedIds([]);
      
      // Start selection box
      const rect = canvasRef.current.getBoundingClientRect();
      setIsSelecting(true);
      setSelectionStart({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  }, []);



  // Handle individual item deletion
  const handleDeleteItem = useCallback((itemId: string) => {
    const newItems = items.filter(item => item.id !== itemId);
    setItems(newItems);
    addToHistory(newItems, []);
    setSelectedIds(prev => prev.filter(id => id !== itemId));
    toast('Item deleted', {
      action: {
        label: 'Undo',
        onClick: handleUndo
      },
      duration: 5000
    });
  }, [items, addToHistory, handleUndo]);

  // Clear all items - wrapped in useCallback to stabilize
  const handleClearAll = useCallback(() => {
    if (items.length === 0) return;
    setItems([]);
    setSelectedIds([]);
    addToHistory([], []);
    toast('Layout cleared', {
      action: {
        label: 'Undo',
        onClick: handleUndo
      },
      duration: 5000
    });
  }, [items.length, addToHistory, handleUndo]);

  // Save layout
  const handleSave = useCallback(() => {
    onSave?.(items);
    setLastSaved(new Date());
    toast('Layout saved successfully!');
  }, [items, onSave]);

  // Get item icon - memoized to prevent recreation
  const getItemIcon = useCallback((type: string) => {
    const item = TOOLBAR_ITEMS.find(t => t.id === type);
    return item?.icon || Square;
  }, []);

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
              variant="default" 
              size="sm" 
              onClick={handleSave}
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
              <Label className="text-sm">Snap to Grid</Label>
              <Switch checked={snapToGrid} onCheckedChange={setSnapToGrid} />
            </div>
            {lastSaved && (
              <span className="text-sm text-muted-foreground">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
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
              <p className="text-sm text-muted-foreground mb-4">
                Drag items onto the canvas to build your layout
              </p>
              <div className="space-y-2">
                {TOOLBAR_ITEMS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.id}
                      className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-grab hover:border-primary/60 transition-colors active:cursor-grabbing"
                      draggable
                      onDragStart={(e) => handleToolbarDragStart(e, tool.id)}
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

            {selectedIds.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Selection</h3>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {selectedIds.length} item{selectedIds.length > 1 ? 's' : ''} selected
                  </p>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleDeleteSelectedStable}
                    className="w-full"
                  >
                    Delete Selected
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-4">
            <div 
              ref={canvasRef}
              className="relative border-2 border-border rounded-lg overflow-hidden bg-muted/10"
              style={{
                width: CANVAS_WIDTH,
                height: CANVAS_HEIGHT,
                backgroundImage: snapToGrid ? `
                  radial-gradient(circle, #d1d5db 1px, transparent 1px)
                ` : 'none',
                backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
                margin: '0 auto'
              }}
              onDrop={handleCanvasDrop}
              onDragOver={(e) => e.preventDefault()}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
            >
              {/* Render all items */}
              {items.map((item) => {
                const Icon = getItemIcon(item.type);
                const isSelected = selectedIds.includes(item.id);
                
                return (
                  <div
                    key={item.id}
                    className={`absolute border-2 cursor-move select-none transition-all ${
                      isSelected 
                        ? 'border-primary shadow-lg z-10' 
                        : 'border-muted-foreground/40 hover:border-primary/60'
                    }`}
                    style={{
                      left: item.x,
                      top: item.y,
                      width: item.width,
                      height: item.height,
                      backgroundColor: item.color,
                      borderRadius: '4px',
                      transform: `rotate(${item.rotation}deg)`
                    }}
                    onMouseDown={(e) => handleItemMouseDown(e, item.id)}
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <Icon className="text-muted-foreground" style={{ fontSize: Math.min(item.width, item.height) * 0.3 }} />
                    </div>
                    
                    {/* Item label */}
                    <div className="absolute -bottom-6 left-0 text-xs text-muted-foreground whitespace-nowrap pointer-events-none">
                      {item.name}
                    </div>

                    {/* Delete button */}
                    {isSelected && (
                      <button
                        className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90 transition-colors z-20"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteItem(item.id);
                        }}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}

                    {/* Selection outline */}
                    {isSelected && (
                      <div className="absolute inset-0 border-2 border-primary border-dashed pointer-events-none"></div>
                    )}
                  </div>
                );
              })}

              {/* Selection box */}
              {selectionBox && (
                <div
                  className="absolute border-2 border-primary border-dashed bg-primary/10 pointer-events-none"
                  style={{
                    left: selectionBox.x,
                    top: selectionBox.y,
                    width: selectionBox.width,
                    height: selectionBox.height
                  }}
                />
              )}
            </div>
          </div>

          {/* Bottom Helper Bar */}
          <div className="border-t border-border bg-card p-3">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-4">
                <span>Items: {items.length}</span>
                <span>Selected: {selectedIds.length}</span>
              </div>
              <span>
                Drag from toolbar to add • Click to select • Shift+click for multi-select • Delete key to remove
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}