import menuJson from './menuData.json';
import { Dish, FilterCategory, Testimonial } from '../types/restaurant';

export const MENU_DISHES: Dish[] = menuJson as Dish[];

export const MENU_CATEGORIES: FilterCategory[] = [
  'All',
  'Starters',
  'Lunch',
  'Dinner',
  'Desserts',
  'Drinks',
];

export const HERO_MEDIA = {
  posterImage: '/src/assets/images/hero_spice_garden_kitchen_1797495748710.jpg',
  chefPortrait: '/src/assets/images/chef_founder_portrait_1797495746626.jpg',
};

export const RESTAURANT_INFO = {
  name: 'Spice Garden',
  tagline: 'Fresh. Spicy. Unforgettable.',
  phone: '+91 98204 71290',
  whatsappNumber: '919820471290',
  email: 'reservations@spicegarden.in',
  address: '42 Saffron Courtyard, Bandra West, Mumbai 400050',
  hours: [
    { days: 'Mon – Thu', time: '11:30 AM – 11:00 PM' },
    { days: 'Fri – Sun', time: '11:30 AM – 12:00 AM' },
  ],
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    name: 'Ananya Deshmukh',
    role: 'Food Critic, Mumbai Dining Guide',
    dishOrdered: 'Mutton Rogan Josh & Garlic Naan',
    rating: 5,
    quote:
      'The Rogan Josh has that unmistakable slow-braised depth you only get over real charcoal. Paired with blistered garlic naan, every bite felt celebratory.',
  },
  {
    id: 'rev-2',
    name: 'Rohan Malhotra',
    role: 'Regular Guest · Bandra West',
    dishOrdered: 'Butter Chicken & Chicken Biryani',
    rating: 5,
    quote:
      'We order Spice Garden every Sunday family lunch. The biryani arrives steaming in sealed aroma, and the makhani gravy never tastes overly sweet.',
  },
  {
    id: 'rev-3',
    name: 'Meera Iyer',
    role: 'Hospitality Consultant',
    dishOrdered: 'Paneer Tikka & Dal Makhani',
    rating: 5,
    quote:
      'From the smoky char on the Paneer Tikka to the 18-hour Dal Makhani and kulhad Masala Chai, their consistency across dine-in and delivery is unmatched.',
  },
  {
    id: 'rev-4',
    name: 'Kabir Mehta',
    role: 'Architect & Cookbook Author',
    dishOrdered: 'Veg Thali & Mango Lassi',
    rating: 5,
    quote:
      'The Veg Thali balances spice, tang, and warmth like a home kitchen elevated by master tandoor craft. Save room for the warm saffron Gulab Jamun.',
  },
];
