import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  OTP: { mobile: string };
};

export type MainStackParamList = {
  HomeTabs: NavigatorScreenParams<BottomTabParamList>;
  TurfDetails: { id: string };
  SlotSelection: { id: string };
  Checkout: { bookingData: any };
  BookingSuccess: { bookingId: string };
  BookingDetails: { id: string };
  Notifications: undefined;
  Wallet: undefined;
  Support: undefined;
  EditProfile: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Bookings: undefined;
  Favorites: undefined;
  Profile: undefined;
};
