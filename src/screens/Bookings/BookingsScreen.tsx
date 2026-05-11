import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Calendar, Clock, ChevronRight } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';
import { useAuthStore } from '../../store/authStore';
import { bookingService } from '../../services/bookingService';
import { useTheme } from '../../context/ThemeContext';
import { ActivityIndicator, RefreshControl } from 'react-native';

type NavigationProp = StackNavigationProp<MainStackParamList>;

const BookingsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchBookings = async (showLoading = true) => {
    if (!user) return;
    if (showLoading) setIsLoading(true);
    try {
      const data = await bookingService.getUserBookings(user.id);
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchBookings();
  }, [user]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchBookings(false);
  };

  const filteredBookings = bookings.filter(b => {
    if (activeTab === 'Upcoming') return b.status === 'Confirmed' || b.status === 'Pending';
    if (activeTab === 'Completed') return b.status === 'Completed';
    if (activeTab === 'Cancelled') return b.status === 'Cancelled';
    return false;
  });

  return (
    <View style={styles.container}>
      <Header title="My Bookings" showBack={false} />
      
      {/* Tabs */}
      <View style={styles.tabContainer}>
        {['Upcoming', 'Completed', 'Cancelled'].map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={[
              styles.tab, 
              { backgroundColor: colors.card, borderColor: colors.border },
              activeTab === tab && { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.05)', borderColor: colors.primary }
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[
              styles.tabText, 
              { color: colors.textSecondary },
              activeTab === tab && { color: colors.primary }
            ]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No {activeTab.toLowerCase()} bookings yet</Text>
              <TouchableOpacity 
                style={[styles.bookNowBtn, { backgroundColor: colors.primary }]}
                onPress={() => navigation.navigate('HomeTabs', { screen: 'Home' })}
              >
                <Text style={[styles.bookNowText, { color: '#FFFFFF' }]}>Book Now</Text>
              </TouchableOpacity>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Card 
            style={styles.bookingCard}
            onPress={() => navigation.navigate('BookingDetails', { id: item.id })}
          >
            <View style={styles.cardTop}>
              <Image source={{ uri: item.image }} style={styles.turfImage} />
              <View style={styles.bookingInfo}>
                <View style={styles.statusRow}>
                  <Text style={styles.bookingId}>{item.id}</Text>
                  <View style={[
                    styles.statusBadge, 
                    item.status === 'Upcoming' ? styles.upcomingBadge : 
                    item.status === 'Completed' ? styles.completedBadge : styles.cancelledBadge
                  ]}>
                    <Text style={[
                      styles.statusText,
                      item.status === 'Upcoming' ? styles.upcomingText : 
                      item.status === 'Completed' ? styles.completedText : styles.cancelledText
                    ]}>{item.status}</Text>
                  </View>
                </View>
                <Text style={styles.turfName}>{item.turfName}</Text>
              </View>
            </View>

            <View style={[styles.cardBottom, { borderTopColor: colors.border }]}>
              <View style={styles.detailItem}>
                <Calendar size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.date}</Text>
              </View>
              <View style={styles.detailItem}>
                <Clock size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.time}</Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={[styles.priceValue, { color: colors.text }]}>₹{item.amount}</Text>
                <ChevronRight size={16} color={colors.textSecondary} />
              </View>
            </View>
          </Card>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loaderContainer: {
    paddingTop: 100,
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTab: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  bookingCard: {
    marginBottom: 16,
    padding: 16,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  turfImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  bookingInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bookingId: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  upcomingBadge: { backgroundColor: 'rgba(59, 130, 246, 0.1)' },
  completedBadge: { backgroundColor: 'rgba(34, 197, 94, 0.1)' },
  cancelledBadge: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  statusText: { fontSize: 10, fontWeight: '700' },
  upcomingText: { color: '#3b82f6' },
  completedText: { color: COLORS.primary },
  cancelledText: { color: COLORS.danger },
  turfName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  priceContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 4,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyContainer: {
    paddingTop: 100,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginBottom: 24,
  },
  bookNowBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  bookNowText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});

export default BookingsScreen;
