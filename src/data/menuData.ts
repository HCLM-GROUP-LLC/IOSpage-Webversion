import { 
  Utensils,
  ChefHat,
  Coffee,
  IceCream,
  Wine,
  Package
} from 'lucide-react';

export interface MenuItem {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  category: string;
  description: string;
  allergens: string[];
  isAvailable: boolean;
  preparationTime: number;
  ingredients: string[];
  tags: string[];
  image?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  nameEn: string;
  icon: any;
  color: string;
}

export const menuCategories: MenuCategory[] = [
  { id: 'appetizers', name: 'Appetizers', nameEn: 'Appetizers', icon: Utensils, color: 'bg-orange-500' },
  { id: 'mains', name: 'Main Courses', nameEn: 'Main Courses', icon: ChefHat, color: 'bg-red-500' },
  { id: 'beverages', name: 'Beverages', nameEn: 'Beverages', icon: Coffee, color: 'bg-blue-500' },
  { id: 'desserts', name: 'Desserts', nameEn: 'Desserts', icon: IceCream, color: 'bg-pink-500' },
  { id: 'alcohol', name: 'Alcoholic Drinks', nameEn: 'Alcoholic Drinks', icon: Wine, color: 'bg-purple-500' },
  { id: 'sides', name: 'Side Dishes', nameEn: 'Side Dishes', icon: Package, color: 'bg-green-500' }
];

export const menuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Caesar Salad',
    nameEn: 'Caesar Salad',
    price: 18.00,
    category: 'appetizers',
    description: 'Fresh romaine lettuce with parmesan cheese and caesar dressing',
    allergens: ['dairy', 'eggs', 'gluten'],
    isAvailable: true,
    preparationTime: 8,
    ingredients: ['lettuce', 'parmesan', 'croutons', 'caesar dressing'],
    tags: ['vegetarian', 'salad', 'fresh'],
    image: 'https://images.unsplash.com/photo-1739436776460-35f309e3f887?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYWVzYXIlMjBzYWxhZCUyMGZyZXNofGVufDF8fHx8MTc1NzY5NDE4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '2',
    name: 'Pan-Seared Salmon',
    nameEn: 'Pan-Seared Salmon',
    price: 32.00,
    category: 'mains',
    description: 'Served with lemon butter sauce and seasonal vegetables',
    allergens: ['fish', 'dairy'],
    isAvailable: true,
    preparationTime: 15,
    ingredients: ['salmon', 'lemon', 'butter', 'seasonal vegetables'],
    tags: ['seafood', 'healthy', 'premium'],
    image: 'https://images.unsplash.com/photo-1720514091975-a322721f0dc3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmlsbGVkJTIwc2FsbW9uJTIwZmlzaHxlbnwxfHx8fDE3NTc3NDYzMzV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '3',
    name: 'Espresso',
    nameEn: 'Espresso',
    price: 4.50,
    category: 'beverages',
    description: 'Classic Italian espresso coffee',
    allergens: [],
    isAvailable: true,
    preparationTime: 3,
    ingredients: ['espresso beans'],
    tags: ['coffee', 'hot', 'caffeine'],
    image: 'https://images.unsplash.com/photo-1612509590595-785e974ed690?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlc3ByZXNzbyUyMGNvZmZlZXxlbnwxfHx8fDE3NTc2ODcxMDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '4',
    name: 'Tiramisu',
    nameEn: 'Tiramisu',
    price: 12.00,
    category: 'desserts',
    description: 'Classic Italian dessert with mascarpone cheese',
    allergens: ['dairy', 'eggs', 'gluten', 'caffeine'],
    isAvailable: false,
    preparationTime: 5,
    ingredients: ['mascarpone', 'ladyfingers', 'coffee', 'cocoa'],
    tags: ['italian', 'creamy', 'coffee-flavored'],
    image: 'https://images.unsplash.com/photo-1710106519622-8c49d0bcff2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0aXJhbWlzdSUyMGRlc3NlcnQlMjBpdGFsaWFufGVufDF8fHx8MTc1Nzc0NjM0NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '5',
    name: 'House Red Wine',
    nameEn: 'House Red Wine',
    price: 8.00,
    category: 'alcohol',
    description: 'Selected house red wine',
    allergens: ['sulfites'],
    isAvailable: true,
    preparationTime: 2,
    ingredients: ['red wine'],
    tags: ['wine', 'alcohol', 'red'],
    image: 'https://images.unsplash.com/photo-1641759756543-20168fcab299?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWQlMjB3aW5lJTIwZ2xhc3N8ZW58MXx8fHwxNzU3NjcwMTAxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '6',
    name: 'Garlic Fries',
    nameEn: 'Garlic Fries',
    price: 9.00,
    category: 'sides',
    description: 'Crispy fries with garlic seasoning',
    allergens: ['gluten'],
    isAvailable: true,
    preparationTime: 12,
    ingredients: ['potatoes', 'garlic', 'herbs', 'oil'],
    tags: ['crispy', 'garlic', 'popular'],
    image: 'https://images.unsplash.com/photo-1615485290836-4ebcebf44aaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYXJsaWMlMjBmcmllcyUyMGNyaXNweXxlbnwxfHx8fDE3NTc3NDYzNDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '7',
    name: 'Grilled Chicken Breast',
    nameEn: 'Grilled Chicken Breast',
    price: 28.00,
    category: 'mains',
    description: 'Herb-marinated chicken breast with roasted vegetables',
    allergens: [],
    isAvailable: true,
    preparationTime: 18,
    ingredients: ['chicken breast', 'herbs', 'roasted vegetables'],
    tags: ['protein', 'healthy', 'gluten-free'],
    image: 'https://images.unsplash.com/photo-1670398564097-0762e1b30b3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmlsbGVkJTIwY2hpY2tlbiUyMGJyZWFzdHxlbnwxfHx8fDE3NTc3NDYzNTJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '8',
    name: 'Margherita Pizza',
    nameEn: 'Margherita Pizza',
    price: 22.00,
    category: 'mains',
    description: 'Traditional pizza with tomato sauce, mozzarella, and basil',
    allergens: ['dairy', 'gluten'],
    isAvailable: true,
    preparationTime: 12,
    ingredients: ['pizza dough', 'tomato sauce', 'mozzarella', 'basil'],
    tags: ['italian', 'vegetarian', 'classic'],
    image: 'https://images.unsplash.com/photo-1652539616341-93a908bcca2e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYXJnaGVyaXRhJTIwcGl6emElMjBpdGFsaWFufGVufDF8fHx8MTc1Nzc0NjM1NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '9',
    name: 'Chocolate Lava Cake',
    nameEn: 'Chocolate Lava Cake',
    price: 14.00,
    category: 'desserts',
    description: 'Warm chocolate cake with molten center, served with vanilla ice cream',
    allergens: ['dairy', 'eggs', 'gluten'],
    isAvailable: true,
    preparationTime: 8,
    ingredients: ['chocolate', 'flour', 'eggs', 'butter', 'vanilla ice cream'],
    tags: ['chocolate', 'warm', 'indulgent'],
    image: 'https://images.unsplash.com/photo-1511911063855-2bf39afa5b2e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaG9jb2xhdGUlMjBsYXZhJTIwY2FrZXxlbnwxfHx8fDE3NTc3NDYzNTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '10',
    name: 'Fresh Orange Juice',
    nameEn: 'Fresh Orange Juice',
    price: 6.50,
    category: 'beverages',
    description: 'Freshly squeezed orange juice',
    allergens: [],
    isAvailable: true,
    preparationTime: 2,
    ingredients: ['fresh oranges'],
    tags: ['fresh', 'healthy', 'vitamin-c'],
    image: 'https://images.unsplash.com/photo-1640625488786-ac3975ac3bf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMG9yYW5nZSUyMGp1aWNlfGVufDF8fHx8MTc1Nzc0NjM2MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  }
];

export const allergenLabels: { [key: string]: string } = {
  dairy: 'Dairy',
  eggs: 'Eggs',
  gluten: 'Gluten',
  fish: 'Fish',
  nuts: 'Nuts',
  shellfish: 'Shellfish',
  soy: 'Soy',
  sulfites: 'Sulfites',
  caffeine: 'Caffeine'
};