import { supabase } from '../lib/supabase';
import { Turf, Slot } from '../types/turf.types';

export const turfService = {
  /**
   * Fetch all active turfs from the 'turfs' table
   */
  getAllTurfs: async (): Promise<Turf[]> => {
    const { data, error } = await supabase
      .from('turfs')
      .select('*')
      .eq('status', 'Active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Map database fields to application types if necessary
    return (data || []).map(item => ({
      id: String(item.id),
      name: item.name || 'Unnamed Turf',
      location: item.location || 'Madurai',
      distance: item.distance || '2.5 km',
      rating: item.rating || 4.5,
      reviews: item.reviews || 120,
      price: item.price_per_hour || 0,
      image: item.image_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800',
      type: item.type || 'Football',
      slots: item.slots || 10,
      about: item.about || 'Premium sports facility.',
      address: item.address || item.location || 'Madurai',
      amenities: item.amenities || ['Parking', 'Washroom'],
      coordinates: item.coordinates || { latitude: 9.9252, longitude: 78.1198 }
    }));
  },

  /**
   * Fetch a specific turf by ID
   */
  getTurfById: async (id: string): Promise<Turf> => {
    const { data, error } = await supabase
      .from('turfs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      id: String(data.id),
      name: data.name || 'Unnamed Turf',
      location: data.location || 'Madurai',
      distance: data.distance || '2.5 km',
      rating: data.rating || 4.5,
      reviews: data.reviews || 120,
      price: data.price_per_hour || 0,
      image: data.image_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800',
      type: data.type || 'Football',
      slots: data.slots || 10,
      about: data.about || 'Premium sports facility with international standard turf.',
      address: data.address || data.location || 'Madurai, Tamil Nadu',
      amenities: data.amenities || ['Parking', 'Washroom', 'Drinking Water'],
      coordinates: data.coordinates || { latitude: 9.9252, longitude: 78.1198 }
    };
  },

  /**
   * Fetch available slots for a specific turf and date
   */
  getTurfSlots: async (turfId: string, date: string): Promise<Slot[]> => {
    const { data, error } = await supabase
      .from('slots')
      .select('*')
      .eq('turf_id', turfId)
      .eq('slot_date', date)
      .eq('is_booked', false)
      .order('start_time', { ascending: true });

    if (error) throw error;
    
    return (data || []).map(item => ({
      id: item.id,
      time: item.start_time.substring(0, 5), // HH:MM
      price: item.price,
      isAvailable: true,
    }));
  },
};
