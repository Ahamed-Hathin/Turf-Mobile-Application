import { supabase } from '../lib/supabase';
import { Coupon } from '../types/coupon.types';

export const couponService = {
  /**
   * Fetch all active and valid coupons for customers
   */
  getActiveCoupons: async (): Promise<Coupon[]> => {
    const now = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('status', 'Active')
      .gte('expires_at', now)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching coupons:', error);
      throw error;
    }

    return data || [];
  },

  /**
   * Fetch coupons specific to a turf
   */
  getTurfCoupons: async (turfId: string): Promise<Coupon[]> => {
    const now = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('status', 'Active')
      .gte('expires_at', now)
      .or(`turf_id.eq.${turfId},turf_id.is.null`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching turf coupons:', error);
      throw error;
    }

    return data || [];
  },

  /**
   * Validate a coupon code
   */
  validateCoupon: async (code: string, bookingAmount: number): Promise<Coupon | null> => {
    const now = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('status', 'Active')
      .gte('expires_at', now)
      .single();

    if (error || !data) return null;

    const coupon = data as Coupon;

    // Check minimum booking amount
    if (coupon.min_booking_amount && bookingAmount < coupon.min_booking_amount) {
      return null;
    }

    return coupon;
  }
};
