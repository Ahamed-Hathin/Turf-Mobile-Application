import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Phone } from 'lucide-react-native';
import { AuthStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { authService } from '../../services/authService';
import { useTheme } from '../../context/ThemeContext';

type NavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen = () => {
  const [mobile, setMobile] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();

  const handleLogin = async () => {
    if (mobile.length === 10) {
      setIsLoading(true);
      setError(null);
      try {
        await authService.sendOTP(mobile);
        navigation.navigate('OTP', { mobile });
      } catch (err: any) {
        setError('Invalid mobile number or verification code. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={[styles.illustration, { backgroundColor: colors.card }]}>
            <Text style={{ fontSize: 80 }}>⚽</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Book Your Game Instantly ⚽</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Enter your mobile number to get started</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Mobile Number"
            placeholder="9876543210"
            keyboardType="phone-pad"
            maxLength={10}
            value={mobile}
            onChangeText={setMobile}
            icon={<Phone color={colors.textSecondary} size={20} />}
            error={!!error}
          />

          {error && (
            <View style={styles.errorContainer}>
              <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
            </View>
          )}

          <Button
            title="Continue"
            onPress={handleLogin}
            isLoading={isLoading}
            disabled={mobile.length !== 10}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            By continuing, you agree to our{' '}
            <Text style={[styles.link, { color: colors.primary }]}>Terms & Conditions</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  illustration: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  form: {
    marginBottom: 30,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    fontWeight: '600',
  },
  errorContainer: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LoginScreen;
