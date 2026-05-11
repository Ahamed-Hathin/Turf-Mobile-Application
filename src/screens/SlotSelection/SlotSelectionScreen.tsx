import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Image, Dimensions, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ChevronLeft, Heart, Share2, Star, MapPin, Clock, Lock, Check, Flame, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, SlideInDown } from 'react-native-reanimated';
import { MainStackParamList } from '../../navigation/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { turfService } from '../../services/turfService';
import { Turf, Slot } from '../../types/turf.types';

const { width } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<MainStackParamList, 'SlotSelection'>;
type RouteProps = RouteProp<MainStackParamList, 'SlotSelection'>;

const TIME_CATEGORIES = [
  { id: 'morning', label: 'Morning', icon: '🌅' },
  { id: 'day', label: 'Day', icon: '☀️' },
  { id: 'night', label: 'Night', icon: '🌙' },
];

const SlotSelectionScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  
  const turfId = route.params?.id;
  const [turf, setTurf] = useState<Turf | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);

  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('night'); // Default to night as it's common for bookings
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const dates = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(now.getDate() + i);
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        date: d.getDate().toString(),
        full: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        iso: d.toISOString().split('T')[0],
        isWeekend: d.getDay() === 0 || d.getDay() === 6
      });
    }
    return days;
  }, []);

  React.useEffect(() => {
    if (turfId) {
      fetchTurfAndSlots();
    }
  }, [turfId]);

  React.useEffect(() => {
    if (turfId && dates[selectedDate]) {
      fetchSlotsOnly();
    }
  }, [selectedDate]);

  const fetchTurfAndSlots = async () => {
    setIsLoading(true);
    try {
      const turfData = await turfService.getTurfById(turfId!);
      setTurf(turfData);
      const slotData = await turfService.getTurfSlots(turfId!, dates[selectedDate].iso);
      setSlots(slotData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSlotsOnly = async () => {
    setIsSlotsLoading(true);
    try {
      const slotData = await turfService.getTurfSlots(turfId!, dates[selectedDate].iso);
      setSlots(slotData);
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setIsSlotsLoading(false);
    }
  };

  const processedSlots = useMemo(() => {
    return slots.map(slot => {
      const hour = parseInt(slot.time.split(':')[0]);
      let category = 'morning';
      if (hour >= 11 && hour < 16) category = 'day';
      if (hour >= 16 || hour < 5) category = 'night';
      
      return {
        ...slot,
        category,
        endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
        status: slot.isAvailable ? 'available' : 'booked'
      };
    });
  }, [slots]);

  const filteredSlots = useMemo(() => 
    processedSlots.filter(slot => slot.category === selectedCategory),
    [selectedCategory, processedSlots]
  );

  const selectedSlot = useMemo(() => 
    processedSlots.find(s => s.id === selectedSlotId),
    [selectedSlotId, processedSlots]
  );

  const handleSlotPress = (id: string, status: string) => {
    if (status === 'booked') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedSlotId(prev => prev === id ? null : id);
  };

  const handleContinue = () => {
    if (selectedSlot) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.navigate('Checkout', {
        bookingData: {
          turfId: turf.id,
          turfName: turf.name,
          turfImage: turf.image,
          date: dates[selectedDate].full,
          time: selectedSlot.time,
          endTime: selectedSlot.endTime,
          price: selectedSlot.price,
          type: turf.type,
        }
      });
    }
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.headerBtn, { backgroundColor: colors.card }]}>
        <ChevronLeft color={colors.text} size={24} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Select Slot</Text>
      <View style={styles.headerRight}>
        <TouchableOpacity style={[styles.headerBtn, { backgroundColor: colors.card }]} onPress={() => setIsFavorite(!isFavorite)}>
          <Heart color={isFavorite ? colors.danger : colors.text} fill={isFavorite ? colors.danger : 'transparent'} size={20} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.headerBtn, { backgroundColor: colors.card }]}>
          <Share2 color={colors.text} size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading || !turf) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const turfImage = turf.image || turf.image_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800';

  const renderTurfSummary = () => (
    <Animated.View entering={FadeInDown.delay(100)} style={[styles.turfCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image source={{ uri: turfImage }} style={styles.turfThumb} />
      <View style={styles.turfInfo}>
        <Text style={[styles.turfName, { color: colors.text }]} numberOfLines={1}>{turf.name}</Text>
        <View style={styles.turfMeta}>
          <View style={styles.ratingBox}>
            <Star size={14} color={colors.gold} fill={colors.gold} />
            <Text style={[styles.ratingText, { color: colors.text }]}>{turf.rating || '4.5'}</Text>
          </View>
          <Text style={[styles.dot, { color: colors.textSecondary }]}>•</Text>
          <Text style={[styles.turfType, { color: colors.textSecondary }]}>{turf.type}</Text>
          <Text style={[styles.dot, { color: colors.textSecondary }]}>•</Text>
          <Zap size={14} color={colors.primary} />
        </View>
        <View style={styles.locationBox}>
          <MapPin size={12} color={colors.textSecondary} />
          <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={1}>{turf.location}</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderDateSelector = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose Date</Text>
      <FlatList
        data={dates}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.dateList}
        snapToInterval={82}
        decelerationRate="fast"
        renderItem={({ item, index }) => {
          const isSelected = selectedDate === index;
          return (
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedDate(index);
              }}
              style={[
                styles.dateItem,
                { backgroundColor: colors.card, borderColor: colors.border },
                isSelected && { borderColor: colors.primary }
              ]}
            >
              {isSelected && (
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Text style={[styles.dateDay, { color: isSelected ? colors.white : colors.textSecondary }]}>{item.day}</Text>
              <Text style={[styles.dateNum, { color: isSelected ? colors.white : colors.text }]}>{item.date}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );

  const renderCategorySelector = () => (
    <View style={styles.section}>
      <View style={styles.categoryContainer}>
        {TIME_CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedCategory(cat.id);
              }}
              style={[
                styles.categoryPill,
                { backgroundColor: colors.card, borderColor: colors.border },
                isSelected && { borderColor: colors.primary }
              ]}
            >
              {isSelected && (
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text style={[styles.categoryLabel, { color: isSelected ? colors.white : colors.textSecondary }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderSlotGrid = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Time Slot</Text>
        {isSlotsLoading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Text style={[styles.slotCount, { color: colors.textSecondary }]}>{filteredSlots.length} available</Text>
        )}
      </View>
      
      <View style={styles.slotGrid}>
        {filteredSlots.map((item, index) => {
          const isSelected = selectedSlotId === item.id;
          const isBooked = item.status === 'booked';
          
          return (
            <Animated.View 
              key={item.id} 
              entering={FadeInDown.delay(index * 50)}
              style={[styles.slotWrapper, { width: (width - 52) / 2 }]}
            >
              <TouchableOpacity
                disabled={isBooked}
                activeOpacity={0.7}
                onPress={() => handleSlotPress(item.id, item.status)}
                style={[
                  styles.slotCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  isSelected && styles.slotSelected,
                  isBooked && { opacity: 0.5, backgroundColor: colors.secondaryBackground }
                ]}
              >
                {isSelected && (
                  <LinearGradient
                    colors={[colors.primary, colors.accent]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                )}
                
                <View style={styles.slotContent}>
                  <View style={styles.slotHeader}>
                    <Clock size={14} color={isSelected ? colors.white : colors.textSecondary} />
                    <Text style={[styles.slotDuration, { color: isSelected ? colors.white : colors.textSecondary }]}>1 Hour</Text>
                  </View>
                  
                  <Text style={[styles.slotTime, { color: isSelected ? colors.white : colors.text }]}>
                    {item.time}
                  </Text>
                  <Text style={[styles.slotTo, { color: isSelected ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>
                    to {item.endTime}
                  </Text>
                  
                  <View style={styles.slotFooter}>
                    <Text style={[styles.slotPrice, { color: isSelected ? colors.white : colors.primary }]}>₹{item.price}</Text>
                    {isBooked ? (
                      <Lock size={14} color={colors.textMuted} />
                    ) : isSelected ? (
                      <View style={styles.checkCircle}>
                        <Check size={10} color={colors.primary} />
                      </View>
                    ) : (
                      <View style={[styles.statusDot, { backgroundColor: colors.primary }]} />
                    )}
                  </View>
                </View>

                {item.badge && !isSelected && (
                  <View style={[styles.badge, { backgroundColor: item.badge === 'Peak' ? '#FEF2F2' : '#F0FDF4' }]}>
                    {item.badge === 'Peak' ? <Flame size={10} color="#EF4444" /> : <Star size={10} color="#16A34A" fill="#16A34A" />}
                    <Text style={[styles.badgeText, { color: item.badge === 'Peak' ? '#EF4444' : '#16A34A' }]}>{item.badge}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
      
      {filteredSlots.length === 0 && !isSlotsLoading && (
        <View style={styles.emptyContainer}>
          <Text style={{ fontSize: 40 }}>😴</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No slots available for this period</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: selectedSlot ? 180 : 100 }]}
      >
        {renderTurfSummary()}
        {renderDateSelector()}
        {renderCategorySelector()}
        {renderSlotGrid()}
      </ScrollView>

      {/* Booking Summary & CTA */}
      {selectedSlot && (
        <Animated.View entering={SlideInDown.springify()} style={styles.bottomWrapper}>
          <BlurView intensity={isDark ? 80 : 100} style={[styles.blurContainer, { borderTopColor: colors.border }]}>
            <View style={[styles.summaryCard, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255,255,255,0.7)' }]}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Selected Slot</Text>
                  <Text style={[styles.summaryTime, { color: colors.text }]}>{selectedSlot.time} - {selectedSlot.endTime}</Text>
                </View>
                <View style={styles.summaryPriceBox}>
                  <Text style={[styles.summaryTotalLabel, { color: colors.textSecondary }]}>Total Price</Text>
                  <Text style={[styles.summaryTotal, { color: colors.primary }]}>₹{selectedSlot.price}</Text>
                </View>
              </View>
              
              <TouchableOpacity activeOpacity={0.9} onPress={handleContinue}>
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  style={styles.continueBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.continueBtnText}>Continue Booking</Text>
                  <View style={styles.btnIcon}>
                    <Check size={20} color={colors.white} />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </BlurView>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 10,
  },
  scrollContent: {
    paddingTop: 10,
  },
  turfCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    borderWidth: 1,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 15 },
      android: { elevation: 4 },
    }),
  },
  turfThumb: {
    width: 85,
    height: 85,
    borderRadius: 18,
  },
  turfInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  turfName: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  turfMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  dot: {
    marginHorizontal: 6,
    fontSize: 12,
  },
  turfType: {
    fontSize: 13,
    fontWeight: '600',
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  dateList: {
    paddingHorizontal: 20,
  },
  dateItem: {
    width: 70,
    height: 85,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  dateDay: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  dateNum: {
    fontSize: 20,
    fontWeight: '800',
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  categoryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    overflow: 'hidden',
    gap: 6,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  slotCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  slotWrapper: {
    marginBottom: 4,
  },
  slotCard: {
    height: 125,
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  slotContent: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotDuration: {
    fontSize: 11,
    fontWeight: '600',
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '800',
  },
  slotTo: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: -2,
  },
  slotFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  slotPrice: {
    fontSize: 16,
    fontWeight: '800',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotSelected: {
    borderWidth: 0,
    ...Platform.select({
      ios: { shadowColor: '#16A34A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
  },
  bottomWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  blurContainer: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  summaryCard: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  summaryTime: {
    fontSize: 18,
    fontWeight: '800',
  },
  summaryPriceBox: {
    alignItems: 'flex-end',
  },
  summaryTotalLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  summaryTotal: {
    fontSize: 22,
    fontWeight: '900',
  },
  continueBtn: {
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  btnIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SlotSelectionScreen;
