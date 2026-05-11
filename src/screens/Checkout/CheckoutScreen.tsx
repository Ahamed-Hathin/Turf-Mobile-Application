import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Tag, CreditCard, ChevronRight } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import Header from '../../components/layout/Header';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type NavigationProp = StackNavigationProp<MainStackParamList, 'Checkout'>;
type RouteProps = RouteProp<MainStackParamList, 'Checkout'>;

import { useTheme } from '../../context/ThemeContext';
import { useAuthStore } from '../../store/authStore';
import { bookingService } from '../../services/bookingService';
import { couponService } from '../../services/couponService';
import { Coupon } from '../../types/coupon.types';

const CheckoutScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  
  const bookingData = route.params?.bookingData || {};
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discount, setDiscount] = useState(0);

  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const subtotal = bookingData.price || 0;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      alert('Please enter a coupon code');
      return;
    }

    try {
      const validCoupon = await couponService.validateCoupon(couponCode, subtotal);
      if (validCoupon) {
        setAppliedCoupon(validCoupon);
        let discountAmount = 0;
        if (validCoupon.discount_type === 'Percentage') {
          discountAmount = Math.round((subtotal * validCoupon.discount_value) / 100);
          if (validCoupon.max_discount_amount) {
            discountAmount = Math.min(discountAmount, validCoupon.max_discount_amount);
          }
        } else {
          discountAmount = validCoupon.discount_value;
        }
        setDiscount(discountAmount);
        alert(`Success! ₹${discountAmount} discount applied.`);
      } else {
        alert('Invalid or expired coupon code');
        setDiscount(0);
        setAppliedCoupon(null);
      }
    } catch (error) {
      console.error('Error applying coupon:', error);
      alert('Failed to apply coupon. Please try again.');
    }
  };

  const handlePayment = async () => {
    if (!user) {
      alert('Please login to continue');
      return;
    }

    setIsLoading(true);
    try {
      const result = await bookingService.createBooking({
        turfId: bookingData.turfId,
        slotId: bookingData.slotId,
        customerId: user.id,
        totalAmount: total,
        couponId: appliedCoupon?.id,
      });

      navigation.navigate('BookingSuccess', { bookingId: result.booking_ref });
    } catch (error: any) {
      alert(error.message || 'Booking failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Checkout" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Booking Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Booking Summary</Text>
          <Card style={styles.summaryCard}>
            <Image source={{ uri: bookingData.turfImage }} style={styles.turfImage} />
            <View style={styles.summaryDetails}>
              <Text style={[styles.turfName, { color: colors.text }]}>{bookingData.turfName}</Text>
              <Text style={[styles.bookingInfo, { color: colors.textSecondary }]}>{bookingData.date} • {bookingData.time}</Text>
              <View style={[styles.badge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(22, 163, 74, 0.08)' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>{bookingData.type}</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Coupons */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Offers & Coupons</Text>
          <View style={styles.couponContainer}>
            <View style={[styles.couponInput, { backgroundColor: colors.card, borderColor: appliedCoupon ? colors.primary : colors.border }]}>
              <Tag size={20} color={appliedCoupon ? colors.primary : colors.textSecondary} />
              <TextInput
                placeholder="Enter coupon code"
                placeholderTextColor={colors.textSecondary}
                style={[styles.input, { color: colors.text }]}
                value={couponCode}
                onChangeText={(text) => {
                  setCouponCode(text);
                  if (appliedCoupon) {
                    setAppliedCoupon(null);
                    setDiscount(0);
                  }
                }}
                autoCapitalize="characters"
              />
            </View>
            <TouchableOpacity 
              style={[styles.applyBtn, { 
                borderColor: appliedCoupon ? colors.primary : colors.primary, 
                backgroundColor: appliedCoupon ? colors.primary : (isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(22, 163, 74, 0.08)') 
              }]} 
              onPress={handleApplyCoupon}
            >
              <Text style={[styles.applyText, { color: appliedCoupon ? colors.white : colors.primary }]}>
                {appliedCoupon ? 'Applied' : 'Apply'}
              </Text>
            </TouchableOpacity>
          </View>
          {appliedCoupon && (
            <Text style={[styles.couponSuccessText, { color: colors.primary }]}>
              Coupon "{appliedCoupon.code}" applied successfully!
            </Text>
          )}
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Price Breakdown</Text>
          <Card style={styles.priceCard}>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Slot Price</Text>
              <Text style={[styles.priceValue, { color: colors.text }]}>₹{subtotal}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>GST (18%)</Text>
              <Text style={[styles.priceValue, { color: colors.text }]}>₹{gst}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.priceRow}>
                <Text style={[styles.priceLabel, { color: colors.primary }]}>Discount</Text>
                <Text style={[styles.priceValue, { color: colors.primary }]}>-₹{discount}</Text>
              </View>
            )}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Grand Total</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>₹{total}</Text>
            </View>
          </Card>
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          <Card style={styles.paymentCard}>
            <TouchableOpacity style={styles.paymentMethod}>
              <View style={[styles.paymentIcon, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(22, 163, 74, 0.08)' }]}>
                <CreditCard size={20} color={colors.primary} />
              </View>
              <Text style={[styles.paymentName, { color: colors.text }]}>UPI / GPay / PhonePe</Text>
              <ChevronRight size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </Card>
        </View>
      </ScrollView>

      {/* Pay Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 10, backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Button 
          title={`Pay ₹${total}`} 
          onPress={handlePayment}
          style={styles.payBtn}
          isLoading={isLoading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  summaryCard: {
    flexDirection: 'row',
    padding: 12,
    gap: 16,
  },
  turfImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  summaryDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  turfName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  bookingInfo: {
    fontSize: 14,
    marginBottom: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  couponContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  couponInput: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
  },
  applyBtn: {
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  applyText: {
    fontWeight: '700',
  },
  priceCard: {
    padding: 20,
    gap: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 14,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  paymentCard: {
    padding: 16,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    borderTopWidth: 1,
  },
  payBtn: {
    width: '100%',
  },
  couponSuccessText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    marginLeft: 4,
  },
});

export default CheckoutScreen;
