import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import BottomTabs from './BottomTabs';
import TurfDetailsScreen from '../screens/TurfDetails/TurfDetailsScreen';
import SlotSelectionScreen from '../screens/SlotSelection/SlotSelectionScreen';
import CheckoutScreen from '../screens/Checkout/CheckoutScreen';
import BookingSuccessScreen from '../screens/BookingSuccess/BookingSuccessScreen';
import BookingDetailsScreen from '../screens/Bookings/BookingDetailsScreen';
import NotificationsScreen from '../screens/Notifications/NotificationsScreen';
import WalletScreen from '../screens/Wallet/WalletScreen';
import SupportScreen from '../screens/Support/SupportScreen';
import { MainStackParamList } from './types';
import { useAuthStore } from '../store/authStore';

import { useTheme } from '../context/ThemeContext';
import { DefaultTheme, DarkTheme } from '@react-navigation/native';

const Stack = createStackNavigator<MainStackParamList>();

const AppNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { isDark, colors } = useTheme();

  const theme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator as any} />
        ) : (
          <>
            <Stack.Screen name="HomeTabs" component={BottomTabs as any} />
            <Stack.Screen name="TurfDetails" component={TurfDetailsScreen} />
            <Stack.Screen name="SlotSelection" component={SlotSelectionScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="BookingSuccess" component={BookingSuccessScreen} />
            <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Wallet" component={WalletScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
