import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Star } from 'lucide-react-native';
import { COLORS, SIZES } from '../../constants/colors';
import Card from '../common/Card';
import { Turf } from '../../types/turf.types';

interface TurfCardProps {
  turf: Turf;
  onPress: () => void;
  onQuickBook?: () => void;
}

import { useTheme } from '../../context/ThemeContext';

const TurfCard: React.FC<TurfCardProps> = ({ turf, onPress, onQuickBook }) => {
  const { colors, isDark } = useTheme();

  return (
    <Card onPress={onPress} style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image 
        source={{ 
          uri: turf.image && turf.image.startsWith('http') 
            ? turf.image 
            : 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800' 
        }} 
        style={styles.image} 
      />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: colors.text }]}>{turf.name}</Text>
          <View style={[styles.ratingContainer, { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.05)' }]}>
            <Star size={14} color={colors.warning} fill={colors.warning} />
            <Text style={[styles.ratingText, { color: colors.warning }]}>{turf.rating}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <MapPin size={14} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>{turf.location} • {turf.distance}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Starting from</Text>
            <Text style={[styles.priceValue, { color: colors.primary }]}>₹{turf.price}<Text style={[styles.priceUnit, { color: colors.textSecondary }]}>/hr</Text></Text>
          </View>
          
          <TouchableOpacity 
            style={[
              styles.quickBookBtn, 
              { 
                backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.05)',
                borderColor: colors.primary
              }
            ]} 
            onPress={(e) => {
              e.stopPropagation();
              onQuickBook?.();
            }}
          >
            <Text style={[styles.quickBookText, { color: colors.primary }]}>Quick Book</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoRow: {
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: '400',
  },
  quickBookBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickBookText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default TurfCard;
