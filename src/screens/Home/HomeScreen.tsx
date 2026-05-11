import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, Image, TextInput, ActivityIndicator, Modal, Alert, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MapPin, Bell, Search, Filter, X, Sun, Moon } from 'lucide-react-native';
import * as Location from 'expo-location';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES, PALETTE } from '../../constants/colors';
import { CATEGORIES, CITIES } from '../../constants/dummyData';
import TurfCard from '../../components/cards/TurfCard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { turfService } from '../../services/turfService';
import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../context/ThemeContext';
import { Turf } from '../../types/turf.types';
import { couponService } from '../../services/couponService';
import { Coupon } from '../../types/coupon.types';

type NavigationProp = StackNavigationProp<MainStackParamList>;

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { theme, colors, isDark, toggleTheme } = useTheme();
  
  const userFirstName = user?.name ? user.name.split(' ')[0] : 'Athlete';
  
  const [selectedCategory, setSelectedCategory] = useState('1');
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTurfs, setFilteredTurfs] = useState<Turf[]>([]);
  
  const [locationName, setLocationName] = useState('Detecting...');
  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [manualLocation, setManualLocation] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.allSettled([fetchTurfs(), fetchCoupons()]);
      setIsLoading(false);
    };
    loadData();
    getUserLocation();
  }, []);

  const fetchTurfs = async () => {
    try {
      const data = await turfService.getAllTurfs();
      setTurfs(data);
      setFilteredTurfs(data);
    } catch (error) {
      console.error('Error fetching turfs:', error);
    }
  };

  const fetchCoupons = async () => {
    try {
      const data = await couponService.getActiveCoupons();
      setCoupons(data);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const getUserLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationName('Madurai, TN'); // Fallback
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverseGeocode.length > 0) {
        const item = reverseGeocode[0];
        const city = item.city || item.district || item.region;
        const state = item.region;
        setLocationName(`${city}${state ? `, ${state}` : ''} 📍`);
      }
    } catch (error) {
      console.error('Error getting location:', error);
      setLocationName('Madurai, TN');
    }
  };

  const handleManualLocation = () => {
    if (!manualLocation.trim()) {
      Alert.alert('Error', 'Location input cannot be empty');
      return;
    }
    setLocationName(`${manualLocation} 📍`);
    setIsLocationModalVisible(false);
    setSuggestions([]);
  };

  const handleLocationChange = (text: string) => {
    setManualLocation(text);
    if (text.length >= 2) {
      const filtered = CITIES.filter(city => 
        city.toLowerCase().includes(text.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (city: string) => {
    setManualLocation(city);
    setSuggestions([]);
    setLocationName(`${city} 📍`);
    setIsLocationModalVisible(false);
  };
  useEffect(() => {
    let result = turfs;
    
    // Filter by category
    if (selectedCategory !== '1') { // Assuming '1' is 'All'
      const categoryName = CATEGORIES.find(c => c.id === selectedCategory)?.name;
      if (categoryName) {
        result = result.filter(t => t.type.toLowerCase().includes(categoryName.toLowerCase()));
      }
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.name.toLowerCase().includes(query) || 
        t.location.toLowerCase().includes(query) ||
        t.type.toLowerCase().includes(query)
      );
    }
    
    setFilteredTurfs(result);
  }, [selectedCategory, searchQuery, turfs]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10, backgroundColor: colors.background }]}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Text style={[styles.greetingText, { color: colors.text }]}>Hi, {userFirstName}</Text>
            <TouchableOpacity 
              style={styles.locationRow}
              onPress={() => setIsLocationModalVisible(true)}
              activeOpacity={0.7}
            >
              <MapPin size={14} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={1}>
                {locationName}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={[styles.headerIconButton, { backgroundColor: colors.card }]}
              onPress={toggleTheme}
              activeOpacity={0.7}
            >
              {isDark ? (
                <Sun size={20} color={colors.gold} />
              ) : (
                <Moon size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.headerIconButton, { backgroundColor: colors.card }]}
              onPress={() => navigation.navigate('Notifications')}
              activeOpacity={0.7}
            >
              <Bell size={20} color={colors.text} />
              <View style={[styles.notificationDot, { borderColor: colors.card }]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Search size={20} color={colors.textSecondary} />
            <TextInput 
              placeholder="Search football, cricket, badminton..."
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity 
            style={[styles.filterButton, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
          >
            <Filter size={20} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Modal */}
      <Modal
        visible={isLocationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocationModalVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(2, 6, 23, 0.6)' }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Change Location</Text>
              <TouchableOpacity onPress={() => setIsLocationModalVisible(false)}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={[styles.locationInput, { backgroundColor: colors.secondaryBackground, color: colors.text, borderColor: colors.border }]}
              placeholder="Enter city or area name"
              placeholderTextColor={colors.textSecondary}
              value={manualLocation}
              onChangeText={handleLocationChange}
            />

            {suggestions.length > 0 && (
              <View style={[styles.suggestionsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ScrollView style={{ maxHeight: 200 }} keyboardShouldPersistTaps="handled">
                  {suggestions.map((city, index) => (
                    <TouchableOpacity 
                      key={index} 
                      style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
                      onPress={() => selectSuggestion(city)}
                    >
                      <MapPin size={16} color={colors.primary} />
                      <Text style={[styles.suggestionText, { color: colors.text }]}>{city}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {manualLocation.length >= 2 && suggestions.length === 0 && (
              <View style={styles.noMatchContainer}>
                <Text style={[styles.noMatchText, { color: colors.textSecondary }]}>No matching locations found</Text>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.useCurrentBtn}
              onPress={() => {
                getUserLocation();
                setIsLocationModalVisible(false);
              }}
            >
              <MapPin size={18} color={colors.primary} />
              <Text style={[styles.useCurrentText, { color: colors.primary }]}>Use Current Location</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleManualLocation}
            >
              <Text style={[styles.saveBtnText, { color: colors.white }]}>Update Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Categories */}
        <View style={styles.section}>
          <FlatList
            data={CATEGORIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.categoryItem,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  selectedCategory === item.id && { borderColor: colors.primary, backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.05)' }
                ]}
                onPress={() => setSelectedCategory(item.id)}
              >
                <Text style={styles.categoryIcon}>{item.icon}</Text>
                <Text style={[
                  styles.categoryName,
                  { color: colors.textSecondary },
                  selectedCategory === item.id && { color: colors.primary }
                ]}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Offers & Banners */}
        {coupons.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Special Offers</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Wallet')}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>View All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={coupons}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.bannerList}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.banner}
                  onPress={() => navigation.navigate('Wallet')}
                >
                  <Image 
                    source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800' }} 
                    style={styles.bannerImage} 
                  />
                  <View style={[styles.bannerOverlay, { backgroundColor: isDark ? 'rgba(2, 6, 23, 0.6)' : 'rgba(15, 23, 42, 0.5)' }]}>
                    <Text style={[styles.bannerTitle, { color: '#FFFFFF' }]}>{item.name}</Text>
                    <Text style={[styles.bannerSubtitle, { color: 'rgba(255, 255, 255, 0.9)' }]}>
                      Use code: {item.code} • {item.discount_type === 'Percentage' ? `${item.discount_value}% OFF` : `₹${item.discount_value} OFF`}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Featured Turfs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Nearby Turfs</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 20 }} />
          ) : filteredTurfs.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No turfs found matching your criteria.</Text>
            </View>
          ) : (
            filteredTurfs.map((turf) => (
              <TurfCard 
                key={turf.id} 
                turf={turf} 
                onPress={() => navigation.navigate('TurfDetails', { id: turf.id })}
                onQuickBook={() => navigation.navigate('SlotSelection', { id: turf.id })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 12,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: colors.card,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  searchBar: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
    height: '100%',
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  filterButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  locationInput: {
    height: 55,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  useCurrentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  useCurrentText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: {
    height: 55,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  suggestionsContainer: {
    marginTop: -16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 10,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  suggestionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  noMatchContainer: {
    padding: 12,
    alignItems: 'center',
  },
  noMatchText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryList: {
    paddingRight: 20,
  },
  categoryItem: {
    width: 80,
    height: 90,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '600',
  },
  bannerList: {
    paddingRight: 20,
  },
  banner: {
    width: 300,
    height: 150,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 16,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  bannerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 24,
    marginTop: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(0,0,0,0.05)',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default HomeScreen;
