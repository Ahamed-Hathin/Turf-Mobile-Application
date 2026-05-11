export interface Coupon {
  id: string;
  name: string;
  code: string;
  description: string | null;
  discount_type: 'Percentage' | 'Amount';
  discount_value: number;
  min_booking_amount: number | null;
  max_discount_amount: number | null;
  expires_at: string;
  status: 'Active' | 'Inactive';
  turf_id: string | null;
  image_url: string | null;
  created_at: string;
}
