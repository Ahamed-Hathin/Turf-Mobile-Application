import { supabase } from '../lib/supabase';

export const authService = {
  /**
   * Send OTP to user's mobile number
   */
  sendOTP: async (mobile: string) => {
    // Note: Supabase expects phone in international format: +91...
    const formattedPhone = mobile.startsWith('+') ? mobile : `+91${mobile}`;
    
    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });

    if (error) throw error;
    return true;
  },

  /**
   * Verify OTP and establish session
   */
  verifyOTP: async (mobile: string, token: string) => {
    const formattedPhone = mobile.startsWith('+') ? mobile : `+91${mobile}`;

    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token,
      type: 'sms',
    });

    if (error) throw error;

    // After auth, ensure the user exists in our 'customers' table as well
    // to keep it compatible with the owner-side athlete database.
    if (data.user) {
      await authService.syncCustomerProfile(data.user);
    }

    return data;
  },

  /**
   * Ensures the authenticated user has a record in the 'customers' table.
   * This is critical for the owner-side app to track lifetime value (LTV).
   */
  syncCustomerProfile: async (user: any) => {
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', user.phone)
      .single();

    if (!existing) {
      await supabase.from('customers').insert({
        id: user.id, // Use same ID as auth
        full_name: user.user_metadata?.full_name || 'Guest Athlete',
        email: user.email || `${user.phone}@linkqs.com`,
        phone: user.phone,
      });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
  },

  /**
   * Update user profile metadata
   */
  updateProfile: async (data: { full_name: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error: authError } = await supabase.auth.updateUser({
      data: data
    });
    if (authError) throw authError;

    // Sync to customers table
    const { error: custError } = await supabase
      .from('customers')
      .update({ full_name: data.full_name })
      .eq('id', user.id);
    
    if (custError) {
      console.warn('Failed to sync profile update to customers table:', custError);
    }

    return true;
  }
};
