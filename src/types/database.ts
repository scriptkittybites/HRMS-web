export type StaffRole = "admin" | "manager" | "receptionist" | "auditor";

export type RoomPhysicalStatus = "ready" | "maintenance" | "inactive";

export type DisplayStatus = "available" | "occupied" | "maintenance" | "inactive";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

export interface RoomCategory {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  capacity: number;
  amenities: string[];
  description: string;
  image_url: string;
}

export interface CorridorRoom {
  room_id: string;
  room_number: string;
  floor: number;
  corridor_order: number;
  physical_status: RoomPhysicalStatus;
  display_status: DisplayStatus;
  category_id: string;
  category_name: string;
  category_slug: string;
  base_price: number;
  active_discount_percent: number;
  effective_nightly_rate: number;
  capacity: number;
  amenities: string[];
  description: string;
}

export interface BookingRecord {
  id: string;
  booking_ref: string;
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  locked_nightly_rate: number;
  locked_discount_percent: number;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  created_by: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
