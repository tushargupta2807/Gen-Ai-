import { getSupabaseClient } from './supabase';
import {
  CartItem,
  DbOrder,
  DbOrderItem,
  DbReservation,
  OrderType,
  UserProfile,
} from '../types/restaurant';

export interface CreateOrderInput {
  orderCode: string;
  userId: string | null;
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
}

export interface CreateReservationInput {
  reservationCode: string;
  userId: string | null;
  guestName: string;
  phone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: string;
  specialRequest: string;
}

export async function fetchUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, phone, default_address, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to load user profile.');
  }
  return data;
}

export async function upsertUserProfile(profile: {
  id: string;
  full_name: string;
  phone: string;
  default_address: string;
}): Promise<UserProfile> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('profiles')
    .upsert(
      {
        id: profile.id,
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim() || null,
        default_address: profile.default_address.trim() || null,
      },
      { onConflict: 'id' }
    )
    .select('id, full_name, phone, default_address, created_at')
    .single();

  if (error) {
    throw new Error(error.message || 'Could not update your profile.');
  }
  return data;
}

export async function createOrderRecord(
  input: CreateOrderInput
): Promise<DbOrder | null> {
  const client = getSupabaseClient();
  const serializedItems: DbOrderItem[] = input.items.map(
    ({ dish, quantity }) => ({
      dish_id: dish.id,
      name: dish.name,
      category: dish.category,
      price: Math.round(dish.price),
      quantity,
      is_veg: dish.isVeg,
    })
  );

  const payload = {
    order_code: input.orderCode,
    user_id: input.userId,
    customer_name: input.customerName.trim(),
    phone: input.phone.trim(),
    order_type: input.orderType,
    address: input.address.trim() || null,
    notes: input.notes.trim() || null,
    items: serializedItems,
    subtotal: Math.round(input.subtotal),
    gst: Math.round(input.gst),
    delivery_fee: Math.round(input.deliveryFee),
    grand_total: Math.round(input.grandTotal),
    status: 'confirmed' as const,
  };

  if (input.userId) {
    const { data, error } = await client
      .from('ret')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      throw new Error(formatDbError(error, 'order'));
    }
    return data as DbOrder;
  }

  // Guest insert: omit .select() because anon users do not have SELECT permission under RLS
  const { error } = await client.from('ret').insert(payload);
  if (error) {
    throw new Error(formatDbError(error, 'order'));
  }
  return null;
}

function formatDbError(
  error: { code?: string; message?: string },
  entity: 'order' | 'reservation'
): string {
  const msg = error.message || '';
  const tableName = entity === 'order' ? 'ret' : 'reservations';

  if (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  ) {
    if (error.code === '42703' || error.code === 'PGRST204') {
      return `Table "${tableName}" is missing expected columns (${msg}). Run supabase/schema.sql in your Supabase SQL Editor.`;
    }
    return `Database table "${tableName}" is not ready in project kzbbrgjrnxasxkdvvcui. Run supabase/schema.sql in your Supabase SQL Editor.`;
  }
  if (error.code === '42703' || error.code === 'PGRST204') {
    return `Table "${tableName}" is missing expected columns (${msg}). Run supabase/schema.sql in your Supabase SQL Editor.`;
  }
  if (error.code === '42501' || error.code === '23502') {
    return `Permission denied by Row Level Security on "${tableName}". Sign in or run the latest supabase/schema.sql in your Supabase SQL Editor.`;
  }
  return msg || `Failed to save your ${entity}.`;
}

export async function fetchUserOrders(userId: string): Promise<DbOrder[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('ret')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load your order history.');
  }
  return (data ?? []) as DbOrder[];
}

export async function createReservationRecord(
  input: CreateReservationInput
): Promise<DbReservation | null> {
  const client = getSupabaseClient();
  const payload = {
    reservation_code: input.reservationCode,
    user_id: input.userId,
    guest_name: input.guestName.trim(),
    phone: input.phone.trim(),
    reservation_date: input.reservationDate,
    reservation_time: input.reservationTime,
    party_size: input.partySize,
    special_request: input.specialRequest.trim() || null,
    status: 'confirmed' as const,
  };

  if (input.userId) {
    const { data, error } = await client
      .from('reservations')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      throw new Error(formatDbError(error, 'reservation'));
    }
    return data as DbReservation;
  }

  const { error } = await client.from('reservations').insert(payload);
  if (error) {
    throw new Error(formatDbError(error, 'reservation'));
  }
  return null;
}

export async function fetchUserReservations(
  userId: string
): Promise<DbReservation[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('reservations')
    .select('*')
    .eq('user_id', userId)
    .order('reservation_date', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Failed to load your table reservations.');
  }
  return (data ?? []) as DbReservation[];
}

export async function cancelUserReservation(
  reservationId: string,
  userId: string
): Promise<DbReservation> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('reservations')
    .update({ status: 'cancelled' })
    .eq('id', reservationId)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message || 'Could not cancel reservation.');
  }
  return data as DbReservation;
}

export async function deleteUserReservation(
  reservationId: string,
  userId: string
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('reservations')
    .delete()
    .eq('id', reservationId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message || 'Could not delete reservation.');
  }
}
