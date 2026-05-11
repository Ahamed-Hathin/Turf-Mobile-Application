import React from 'react';
import { TouchableOpacity, ViewStyle, StyleSheet, View, StyleProp } from 'react-native';
import { COLORS, SIZES } from '../../constants/colors';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'elevated' | 'flat';
}
import { useTheme } from '../../context/ThemeContext';

const Card: React.FC<CardProps> = ({ children, onPress, style, variant = 'elevated' }) => {
  const Component = onPress ? TouchableOpacity : View;
  const { colors } = useTheme();

  return (
    <Component
      onPress={onPress}
      activeOpacity={onPress ? 0.9 : 1}
      style={[
        styles.card,
        { 
          backgroundColor: variant === 'elevated' ? colors.elevatedCard : colors.card,
          borderColor: colors.border
        },
        variant === 'elevated' ? styles.elevated : styles.flat,
        style,
      ]}
    >
      {children}
    </Component>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
  },
  elevated: {
    borderWidth: 1,
  },
  flat: {
    borderWidth: 0,
  },
});

export default Card;
