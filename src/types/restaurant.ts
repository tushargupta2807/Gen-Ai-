export type DishCategory =
  | 'Starters'
  | 'Lunch'
  | 'Dinner'
  | 'Desserts'
  | 'Drinks';

export type FilterCategory = 'All' | DishCategory;

export type DietaryFilter = 'all' | 'veg' | 'non-veg';

export type OrderType = 'Delivery' | 'Takeaway' | 'Dine-in';

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  description: string;
  price: number;
  isVeg: boolean;
  rating: number;
  prepTime: string;
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  image: string;
  imagePosition?: string;
  popular?: boolean;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface CheckoutFormData {
  name: string;
  phone: string;
  address: string;
  orderType: OrderType;
  notes: string;
}

export interface OrderConfirmation {
  orderId: string;
  customerName: string;
  phone: string;
  orderType: OrderType;
  address: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  gst: number;
  deliveryFee: number;
  grandTotal: number;
  placedAt: string;
  savedToAccount?: boolean;
  savedToBackend?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  dishOrdered: string;
  rating: number;
  quote: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string | null;
  default_address: string | null;
  created_at?: string;
}

export interface DbOrderItem {
  dish_id: string;
  name: string;
  category: DishCategory;
  price: number;
  quantity: number;
  is_veg: boolean;
}

export interface DbOrder {
  id: string;
  order_code: string;
  user_id: string;
  customer_name: string;
  phone: string;
  order_type: OrderType;
  address: string | null;
  notes: string | null;
  items: DbOrderItem[];
  subtotal: number;
  gst: number;
  delivery_fee: number;
  grand_total: number;
  status: 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  created_at: string;
}

export interface DbReservation {
  id: string;
  reservation_code: string;
  user_id: string;
  guest_name: string;
  phone: string;
  reservation_date: string;
  reservation_time: string;
  party_size: string;
  special_request: string | null;
  status: 'confirmed' | 'cancelled';
  created_at: string;
}
