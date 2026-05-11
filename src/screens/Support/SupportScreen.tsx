import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { MessageCircle, Phone, Mail, ChevronDown, HelpCircle } from 'lucide-react-native';
import { COLORS, SIZES } from '../../constants/colors';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';

const SupportScreen = () => {
  const supportChannels = [
    { icon: <MessageCircle size={24} color="#25D366" />, title: 'WhatsApp Support', desc: 'Chat with our team instantly', action: () => {} },
    { icon: <Phone size={24} color={COLORS.primary} />, title: 'Call Support', desc: 'Available 09:00 AM - 09:00 PM', action: () => Linking.openURL('tel:+919876543210') },
    { icon: <Mail size={24} color="#EA4335" />, title: 'Email Support', desc: 'Get response within 24 hours', action: () => Linking.openURL('mailto:support@linkqs.com') },
  ];

  const faqs = [
    { q: 'How do I cancel my booking?', a: 'You can cancel your booking from the "My Bookings" section up to 4 hours before the slot time for a full refund.' },
    { q: 'When will I receive my refund?', a: 'Refunds are usually processed within 3-5 business days to your original payment method or instantly to your Linkqs wallet.' },
    { q: 'Can I change my slot after booking?', a: 'Currently, direct rescheduling is not supported. Please cancel and rebook for the desired slot.' },
  ];

  return (
    <View style={styles.container}>
      <Header title="Help & Support" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          {supportChannels.map((item, index) => (
            <Card key={index} style={styles.supportCard} onPress={item.action}>
              <View style={styles.supportIcon}>
                {item.icon}
              </View>
              <View style={styles.supportInfo}>
                <Text style={styles.supportTitle}>{item.title}</Text>
                <Text style={styles.supportDesc}>{item.desc}</Text>
              </View>
            </Card>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {faqs.map((item, index) => (
            <Card key={index} style={styles.faqCard}>
              <View style={styles.faqHeader}>
                <HelpCircle size={18} color={COLORS.primary} />
                <Text style={styles.faqQuestion}>{item.q}</Text>
              </View>
              <Text style={styles.faqAnswer}>{item.a}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 16,
  },
  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  supportIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportInfo: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  supportDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  faqCard: {
    padding: 20,
    marginBottom: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  faqAnswer: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    paddingLeft: 28,
  },
});

export default SupportScreen;
