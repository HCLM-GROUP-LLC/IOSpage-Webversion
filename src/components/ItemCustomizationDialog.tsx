import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Card, CardContent } from './ui/card';
import { MenuItem } from '../data/menuData';
import { ItemCustomization } from '../App';
import { 
  Plus, 
  X, 
  Clock, 
  DollarSign,
  NotebookPen,
  ChefHat,
  Minus
} from 'lucide-react';

interface ItemCustomizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: MenuItem | null;
  initialCustomization?: ItemCustomization;
  initialQuantity?: number;
  onConfirm: (quantity: number, customization: ItemCustomization) => void;
}

// Common customization options for restaurant items
const COMMON_EXTRAS = [
  'Extra Cheese', 'Extra Sauce', 'Extra Spicy', 'Extra Sugar', 'Extra Salt',
  'Extra Onions', 'Extra Pickles', 'Extra Lettuce', 'Extra Tomato', 'Extra Bacon',
  'Extra Dressing', 'Extra Butter', 'Extra Garlic', 'Extra Herbs', 'Extra Lime',
  'Double Portion', 'Extra Hot', 'Extra Ice', 'Extra Whipped Cream'
];

const COMMON_REMOVALS = [
  'No Onions', 'No Pickles', 'No Tomato', 'No Lettuce', 'No Cheese',
  'No Sauce', 'No Salt', 'No Sugar', 'No Ice', 'No Spice',
  'No Garlic', 'No Herbs', 'No Dressing', 'No Butter', 'No Bacon',
  'No Mayo', 'No Mustard', 'No Ketchup', 'Dairy Free', 'Gluten Free'
];

export function ItemCustomizationDialog({
  open,
  onOpenChange,
  item,
  initialCustomization,
  initialQuantity = 1,
  onConfirm
}: ItemCustomizationDialogProps) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [extras, setExtras] = useState<string[]>([]);
  const [removals, setRemovals] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [customExtra, setCustomExtra] = useState('');
  const [customRemoval, setCustomRemoval] = useState('');

  useEffect(() => {
    if (open && initialCustomization) {
      setExtras(initialCustomization.extras);
      setRemovals(initialCustomization.removals);
      setNotes(initialCustomization.notes);
    } else if (open) {
      setExtras([]);
      setRemovals([]);
      setNotes('');
    }
    setQuantity(initialQuantity);
    setCustomExtra('');
    setCustomRemoval('');
  }, [open, initialCustomization, initialQuantity]);

  const addExtra = (extra: string) => {
    if (!extras.includes(extra)) {
      setExtras([...extras, extra]);
    }
  };

  const removeExtra = (extra: string) => {
    setExtras(extras.filter(e => e !== extra));
  };

  const addRemoval = (removal: string) => {
    if (!removals.includes(removal)) {
      setRemovals([...removals, removal]);
    }
  };

  const removeRemoval = (removal: string) => {
    setRemovals(removals.filter(r => r !== removal));
  };

  const addCustomExtra = () => {
    if (customExtra.trim() && !extras.includes(customExtra.trim())) {
      setExtras([...extras, customExtra.trim()]);
      setCustomExtra('');
    }
  };

  const addCustomRemoval = () => {
    if (customRemoval.trim() && !removals.includes(customRemoval.trim())) {
      setRemovals([...removals, customRemoval.trim()]);
      setCustomRemoval('');
    }
  };

  const handleConfirm = () => {
    const customization: ItemCustomization = {
      extras,
      removals,
      notes: notes.trim()
    };
    onConfirm(quantity, customization);
    onOpenChange(false);
  };

  const updateQuantity = (newQuantity: number) => {
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-hidden">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2">
            <ChefHat size={20} />
            Customize Item
          </DialogTitle>
          <DialogDescription>
            Customize your order and add special instructions
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full">
          {/* Fixed Action Buttons - Top */}


          {/* Main Content - No Scroll */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Item Info */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">{item.nameEn}</p>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          {item.preparationTime} min
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign size={14} />
                          ${item.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quantity */}
              <div className="space-y-2">
                <Label>Quantity</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(quantity - 1)}
                    disabled={quantity <= 1}
                    className="h-10 w-10 p-0"
                  >
                    <Minus size={16} />
                  </Button>
                  <span className="w-12 text-center font-medium text-lg">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(quantity + 1)}
                    className="h-10 w-10 p-0"
                  >
                    <Plus size={16} />
                  </Button>
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="font-medium">Total ({quantity} item{quantity > 1 ? 's' : ''})</span>
                <span className="font-bold text-lg">${(item.price * quantity).toFixed(2)}</span>
              </div>

              {/* Special Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="flex items-center gap-2">
                  <NotebookPen size={16} />
                  Special Instructions
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Any special requests or cooking instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[60px] resize-none"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4 overflow-hidden">
              {/* Extras */}
              <div className="space-y-3">
                <Label className="text-base font-medium text-green-600">Add Extras</Label>
                
                {/* Selected Extras */}
                {extras.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {extras.map((extra) => (
                      <Badge key={extra} variant="default" className="flex items-center gap-1 text-xs">
                        {extra}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExtra(extra)}
                          className="h-3 w-3 p-0 hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <X size={10} />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Common Extras - Compact Grid */}
                <div className="grid grid-cols-3 gap-1 text-xs">
                  {COMMON_EXTRAS.slice(0, 12).map((extra) => (
                    <Button
                      key={extra}
                      variant={extras.includes(extra) ? "default" : "outline"}
                      size="sm"
                      onClick={() => extras.includes(extra) ? removeExtra(extra) : addExtra(extra)}
                      className="text-xs h-7 px-2"
                    >
                      {extras.includes(extra) ? <X size={10} className="mr-1" /> : <Plus size={10} className="mr-1" />}
                      {extra.length > 8 ? extra.substring(0, 8) + '...' : extra}
                    </Button>
                  ))}
                </div>

                {/* Custom Extra - Compact */}
                <div className="flex gap-1">
                  <Input
                    placeholder="Custom extra..."
                    value={customExtra}
                    onChange={(e) => setCustomExtra(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCustomExtra()}
                    className="flex-1 h-8 text-sm"
                  />
                  <Button onClick={addCustomExtra} disabled={!customExtra.trim()} size="sm" className="h-8 px-3">
                    <Plus size={14} />
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Removals */}
              <div className="space-y-3">
                <Label className="text-base font-medium text-red-600">Remove Items</Label>
                
                {/* Selected Removals */}
                {removals.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {removals.map((removal) => (
                      <Badge key={removal} variant="destructive" className="flex items-center gap-1 text-xs">
                        {removal}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRemoval(removal)}
                          className="h-3 w-3 p-0 hover:bg-destructive-foreground hover:text-destructive"
                        >
                          <X size={10} />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Common Removals - Compact Grid */}
                <div className="grid grid-cols-3 gap-1 text-xs">
                  {COMMON_REMOVALS.slice(0, 12).map((removal) => (
                    <Button
                      key={removal}
                      variant={removals.includes(removal) ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => removals.includes(removal) ? removeRemoval(removal) : addRemoval(removal)}
                      className="text-xs h-7 px-2"
                    >
                      {removals.includes(removal) ? <X size={10} className="mr-1" /> : <Minus size={10} className="mr-1" />}
                      {removal.length > 8 ? removal.substring(0, 8) + '...' : removal}
                    </Button>
                  ))}
                </div>

                {/* Custom Removal - Compact */}
                <div className="flex gap-1">
                  <Input
                    placeholder="Custom removal..."
                    value={customRemoval}
                    onChange={(e) => setCustomRemoval(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCustomRemoval()}
                    className="flex-1 h-8 text-sm"
                  />
                  <Button onClick={addCustomRemoval} disabled={!customRemoval.trim()} size="sm" className="h-8 px-3">
                    <Minus size={14} />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Fixed Action Buttons - Bottom */}
          <div className="flex gap-2 mt-4 p-3 bg-muted/50 rounded-lg border">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleConfirm} className="flex-1">
              {initialCustomization ? 'Update Item' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}