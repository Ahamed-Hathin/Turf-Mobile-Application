import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CheckCircle2, FileText, Home } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import Button from '../../components/common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type NavigationProp = StackNavigationProp<MainStackParamList, 'BookingSuccess'>;
type RouteProps = RouteProp<MainStackParamList, 'BookingSuccess'>;

import { useTheme } from '../../context/ThemeContext';

const BookingSuccessScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  const bookingId = route.params?.bookingId || 'BK-9921';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <CheckCircle2 size={100} color={colors.primary} />
        </View>
        
        <Text style={[styles.title, { color: colors.text }]}>Booking Confirmed!</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your game is successfully scheduled. Get ready to play!</Text>
        
        <View style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Booking ID</Text>
          <Text style={[styles.value, { color: colors.text }]}>{bookingId}</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.label, { color: colors.textSecondary }]}>Payment Status</Text>
          <Text style={[styles.value, { color: colors.primary }]}>Success</Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <Button 
          title="View My Bookings" 
          onPress={() => navigation.navigate('HomeTabs', { screen: 'Bookings' })}
          variant="primary"
          style={styles.button}
          icon={<FileText size={20} color={colors.white} />}
        />
        <TouchableOpacity 
          style={styles.homeBtn}
          onPress={() => navigation.replace('HomeTabs', { screen: 'Home' })}
        >
          <Home size={20} color={colors.textSecondary} />
          <Text style={[styles.homeBtnText, { color: colors.textSecondary }]}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  bookingCard: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    marginBottom: 20,
  },
  footer: {
    gap: 16,
  },
  button: {
    width: '100%',
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  homeBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default BookingSuccessScreen;
