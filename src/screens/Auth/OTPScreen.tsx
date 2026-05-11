import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import Button from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';

import { useTheme } from '../../context/ThemeContext';

type NavigationProp = StackNavigationProp<AuthStackParamList, 'OTP'>;
type OTPRouteProp = RouteProp<AuthStackParamList, 'OTP'>;

const OTPScreen = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<OTPRouteProp>();
  const setAuthenticated = useAuthStore((state) => state.setUser);
  const mobile = route.params?.mobile || '';
  const { colors } = useTheme();

  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOTPChange = (value: string, index: number) => {
    const sanitizedValue = value.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    
    if (sanitizedValue.length > 1) {
      const pastedOtp = sanitizedValue.slice(0, 6).split('');
      const updatedOtp = [...otp];
      pastedOtp.forEach((char, i) => {
        if (i < 6) updatedOtp[i] = char;
      });
      setOtp(updatedOtp);
      const lastIndex = Math.min(pastedOtp.length - 1, 5);
      inputRefs.current[lastIndex]?.focus();
      return;
    }

    newOtp[index] = sanitizedValue;
    setOtp(newOtp);

    if (sanitizedValue !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are filled
    if (sanitizedValue !== '' && newOtp.every(digit => digit !== '')) {
      handleVerifyAuto(newOtp.join(''));
    }
  };

  const handleVerifyAuto = async (otpValue: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { user } = await authService.verifyOTP(mobile, otpValue);
      if (user) {
        setAuthenticated({ 
          id: user.id,
          name: user.user_metadata?.full_name || 'Athlete', 
          mobile 
        });
      } else {
        throw new Error('Verification failed');
      }
    } catch (err: any) {
      setError('Invalid mobile number or verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (otp.some(digit => digit === '')) {
      setError('Please enter the complete verification code.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const otpValue = otp.join('');
      const { user } = await authService.verifyOTP(mobile, otpValue);
      
      if (user) {
        setAuthenticated({ 
          id: user.id,
          name: user.user_metadata?.full_name || 'Athlete', 
          mobile 
        });
      } else {
        throw new Error('Verification failed');
      }
    } catch (err: any) {
      setError('Invalid mobile number or verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Verification Code</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Sent to +91 {mobile}</Text>
        </View>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={[
                styles.otpInput,
                { 
                  backgroundColor: colors.card, 
                  borderColor: error ? colors.danger : (digit !== '' ? colors.primary : colors.border),
                  color: error ? colors.danger : colors.text 
                }
              ]}
              keyboardType="number-pad"
              maxLength={6}
              value={digit}
              onChangeText={(val) => handleOTPChange(val, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              selectTextOnFocus
              placeholderTextColor={colors.textMuted}
            />
          ))}
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
          </View>
        )}

        <View style={styles.timerContainer}>
          {timer > 0 ? (
            <Text style={[styles.timerText, { color: colors.textSecondary }]}>Resend code in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={() => {
              setTimer(30);
              authService.sendOTP(mobile);
            }}>
              <Text style={[styles.resendText, { color: colors.primary }]}>Resend Code</Text>
            </TouchableOpacity>
          )}
        </View>

        <Button
          title="Verify & Continue"
          onPress={handleVerify}
          isLoading={isLoading}
          disabled={otp.some(digit => digit === '')}
        />

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.changeNumber}>
          <Text style={[styles.changeNumberText, { color: colors.textSecondary }]}>Change Mobile Number</Text>
        </TouchableOpacity>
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
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  timerText: {
    fontSize: 14,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  changeNumber: {
    marginTop: 20,
    alignItems: 'center',
  },
  changeNumberText: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  errorContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default OTPScreen;
