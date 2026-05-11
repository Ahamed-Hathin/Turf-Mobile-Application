import { supabase } from '../lib/supabase';

interface BookingRequest {
  turfId: string;
  slotId: string;
  customerId: string;
  totalAmount: number;
  couponId?: string;
}

export const bookingService = {
  /**
   * Creates a new booking and updates slot status.
   * Note: In production, this should be handled by a Supabase Database Function (RPC)
   * to ensure atomicity (all or nothing).
   */
  createBooking: async (request: BookingRequest) => {
    const bookingRef = `BK-${Math.floor(1000 + Math.random() * 9000)}`;

    // 1. Create the booking record
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        booking_ref: bookingRef,
        customer_id: request.customerId,
        slot_id: request.slotId,
        coupon_id: request.couponId,
        total_amount: request.totalAmount,
        status: 'Confirmed',
      })
      .select()
      .single();

    if (bookingError) throw bookingError;

    // 2. Update the slot to 'is_booked = true'
    const { error: slotError } = await supabase
      .from('slots')
      .update({ is_booked: true })
      .eq('id', request.slotId);

    if (slotError) {
      // Rollback: delete booking if slot update fails
      await supabase.from('bookings').delete().eq('id', booking?.id);
      throw slotError;
    }

    return booking;
  },

  /**
   * Fetch user's bookings
   */
  getUserBookings: async (customerId: string) => {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        slots (*, turfs (*))
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return data.map(item => ({
      id: item.booking_ref,
      turfName: item.slots?.turfs?.name,
      date: item.slots?.slot_date,
      time: item.slots?.start_time.substring(0, 5),
      amount: item.total_amount,
      status: item.status,
      image: item.slots?.turfs?.image_url,
    }));
  }
};
