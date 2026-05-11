import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Phone, MapPin, Calendar, Clock, CreditCard, Download } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import { BOOKINGS } from '../../constants/dummyData';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

type RouteProps = RouteProp<MainStackParamList, 'BookingDetails'>;

const BookingDetailsScreen = () => {
  const route = useRoute<RouteProps>();
  const bookingId = route.params?.id || 'BK-7829';
  const booking = BOOKINGS.find(b => b.id === bookingId) || BOOKINGS[0];

  return (
    <View style={styles.container}>
      <Header title="Booking Details" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusSection}>
          <View style={[
            styles.statusBadge, 
            booking.status === 'Upcoming' ? styles.upcomingBadge : 
            booking.status === 'Completed' ? styles.completedBadge : styles.cancelledBadge
          ]}>
            <Text style={[
              styles.statusText,
              booking.status === 'Upcoming' ? styles.upcomingText : 
              booking.status === 'Completed' ? styles.completedText : styles.cancelledText
            ]}>{booking.status}</Text>
          </View>
          <Text style={styles.bookingId}>Booking ID: {booking.id}</Text>
        </View>

        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Turf Details</Text>
          <Text style={styles.turfName}>{booking.turfName}</Text>
          <View style={styles.detailRow}>
            <MapPin size={16} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>Madurai East, TN</Text>
          </View>
          <TouchableOpacity style={styles.actionBtn} onPress={() => Linking.openURL('tel:+919876543210')}>
            <Phone size={16} color={COLORS.primary} />
            <Text style={styles.actionBtnText}>Call Turf Manager</Text>
          </TouchableOpacity>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Slot Details</Text>
          <View style={styles.detailRow}>
            <Calendar size={18} color={COLORS.primary} />
            <Text style={styles.detailValue}>{booking.date}</Text>
          </View>
          <View style={styles.detailRow}>
            <Clock size={18} color={COLORS.primary} />
            <Text style={styles.detailValue}>{booking.time}</Text>
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Amount Paid</Text>
            <Text style={styles.paymentValue}>₹{booking.amount}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Payment Method</Text>
            <View style={styles.paymentMethod}>
              <CreditCard size={14} color={COLORS.textSecondary} />
              <Text style={styles.paymentMethodText}>UPI / GPay</Text>
            </View>
          </View>
        </Card>

        <View style={styles.actionsContainer}>
          <Button 
            title="Download Invoice" 
            onPress={() => {}} 
            variant="secondary"
            icon={<Download size={20} color={COLORS.text} />}
          />
          {booking.status === 'Upcoming' && (
            <Button 
              title="Cancel Booking" 
              onPress={() => {}} 
              variant="danger"
              style={{ marginTop: 12 }}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  statusSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 8,
  },
  upcomingBadge: { backgroundColor: 'rgba(59, 130, 246, 0.1)' },
  completedBadge: { backgroundColor: 'rgba(34, 197, 94, 0.1)' },
  cancelledBadge: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  statusText: { fontSize: 14, fontWeight: '800' },
  upcomingText: { color: '#3b82f6' },
  completedText: { color: COLORS.primary },
  cancelledText: { color: COLORS.danger },
  bookingId: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  infoCard: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  turfName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    padding: 12,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  actionBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  paymentValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentMethodText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  actionsContainer: {
    marginTop: 20,
  },
});

export default BookingDetailsScreen;
