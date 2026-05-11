import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, FlatList, Share, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../components/common/Button';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ChevronLeft, Heart, Share2, Star, MapPin, Clock, Info, Car, Bath, Droplets, Lightbulb, Activity, Camera, DoorOpen, Users, CreditCard } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import { turfService } from '../../services/turfService';
import { Turf } from '../../types/turf.types';

type NavigationProp = StackNavigationProp<MainStackParamList, 'TurfDetails'>;
type RouteProps = RouteProp<MainStackParamList, 'TurfDetails'>;

const AmenityIcon = ({ name, size = 18 }: { name: string, size?: number }) => {
  const { colors } = useTheme();
  const iconProps = { size, color: colors.primary };
  switch (name.toLowerCase()) {
    case 'parking': return <Car {...iconProps} />;
    case 'washroom': return <Bath {...iconProps} />;
    case 'drinking water': return <Droplets {...iconProps} />;
    case 'lights': return <Lightbulb {...iconProps} />;
    case 'first aid': return <Activity {...iconProps} />;
    case 'cctv': return <Camera {...iconProps} />;
    case 'changing room': return <DoorOpen {...iconProps} />;
    case 'seating': return <Users {...iconProps} />;
    case 'online payment': return <CreditCard {...iconProps} />;
    default: return <Info {...iconProps} />;
  }
};

const TurfDetailsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [isFavorite, setIsFavorite] = useState(false);
  
  const turfId = route.params?.id;
  const [turf, setTurf] = useState<Turf | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    if (turfId) {
      fetchTurfDetails();
    }
  }, [turfId]);

  const fetchTurfDetails = async () => {
    setIsLoading(true);
    try {
      const data = await turfService.getTurfById(turfId!);
      setTurf(data);
    } catch (error) {
      console.error('Error fetching turf details:', error);
      Alert.alert('Error', 'Failed to load turf details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${turf.name} on Linkqs! Book your slot now.`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!turf) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>Turf not found</Text>
        <Button 
          title="Go Back" 
          onPress={() => navigation.goBack()} 
          style={{ marginTop: 20, width: 150 }} 
        />
      </View>
    );
  }

  const turfImage = turf.image || turf.image_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Image Header */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: turfImage }} 
            style={styles.image} 
          />
          
          <View style={[styles.navOverlay, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity 
              style={styles.circleBtn} 
              onPress={() => navigation.goBack()}
            >
              <ChevronLeft color="#FFFFFF" size={24} />
            </TouchableOpacity>
            
            <View style={styles.rightNav}>
              <TouchableOpacity 
                style={styles.circleBtn}
                onPress={() => setIsFavorite(!isFavorite)}
              >
                <Heart 
                  color={isFavorite ? colors.danger : "#FFFFFF"} 
                  size={24} 
                  fill={isFavorite ? colors.danger : 'transparent'} 
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.circleBtn}
                onPress={handleShare}
              >
                <Share2 color="#FFFFFF" size={24} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.detailsContent, { backgroundColor: colors.background }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.name, { color: colors.text }]}>{turf.name}</Text>
              <View style={styles.ratingRow}>
                <Star size={16} color={colors.warning} fill={colors.warning} />
                <Text style={[styles.ratingText, { color: colors.text }]}>{turf.rating || '4.5'}</Text>
                <Text style={[styles.reviewsText, { color: colors.textSecondary }]}>({turf.reviews || '120'} Reviews)</Text>
              </View>
            </View>
            <View style={[styles.sportBadge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.05)', borderColor: colors.primary }]}>
              <Text style={[styles.sportText, { color: colors.primary }]}>{turf.type}</Text>
            </View>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <MapPin size={20} color={colors.primary} />
              <View>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Location</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{turf.location}</Text>
              </View>
            </View>
            <View style={styles.infoItem}>
              <Clock size={20} color={colors.primary} />
              <View>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Timing</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>06:00 AM - 11:00 PM</Text>
              </View>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Amenities</Text>
            <View style={styles.amenitiesGrid}>
              {(turf.amenities || ['Parking', 'Washroom', 'Drinking Water']).map((item, index) => (
                <View key={index} style={[styles.amenityItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <AmenityIcon name={item} />
                  <Text style={[styles.amenityText, { color: colors.text }]}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
            <Text style={[styles.aboutText, { color: colors.textSecondary }]}>{turf.about || 'Premium sports facility with international standard turf. Perfect for football, cricket, and more.'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Address</Text>
            <Text style={[styles.aboutText, { color: colors.textSecondary }]}>{turf.address || turf.location}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 10, backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Price</Text>
          <Text style={[styles.priceValue, { color: colors.primary }]}>₹{turf.price}<Text style={[styles.priceUnit, { color: colors.textSecondary }]}>/hr</Text></Text>
        </View>
        <Button 
          title="Book Now" 
          onPress={() => navigation.navigate('SlotSelection', { id: turf.id })}
          style={styles.bookBtn}
        />
      </View>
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
  scrollContent: {
    paddingBottom: 120,
  },
  imageContainer: {
    height: 350,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  navOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  rightNav: {
    flexDirection: 'row',
    gap: 12,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(2, 6, 23, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsContent: {
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
  },
  reviewsText: {
    fontSize: 14,
  },
  sportBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  sportText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  amenityIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityText: {
    fontSize: 13,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  priceLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  priceUnit: {
    fontSize: 14,
    fontWeight: '400',
  },
  bookBtn: {
    width: 180,
  },
});

export default TurfDetailsScreen;
