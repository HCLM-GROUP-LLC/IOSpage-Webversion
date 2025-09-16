import { ImageWithFallback } from './figma/ImageWithFallback';
import { menuItems } from '../data/menuData';
import { Image } from 'lucide-react';

export function MenuImagePreview() {
  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Menu Items with Images</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuItems.slice(0, 6).map((item) => (
          <div key={item.id} className="border rounded-lg overflow-hidden">
            <div className="h-32 w-full relative">
              {item.image ? (
                <ImageWithFallback
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Image size={32} className="text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="p-3">
              <h3 className="font-medium">{item.name}</h3>
              <p className="text-sm text-muted-foreground">{item.nameEn}</p>
              <p className="text-lg font-bold mt-2">${item.price.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}