import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Wallet, History, Gift, ArrowUpRight, Tag, Info } from 'lucide-react-native';
import { COLORS, SIZES } from '../../constants/colors';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { couponService } from '../../services/couponService';
import { Coupon } from '../../types/coupon.types';
import { useTheme } from '../../context/ThemeContext';
import * as Clipboard from 'expo-clipboard';

const WalletScreen = () => {
  const { colors, isDark } = useTheme();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCoupons = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const data = await couponService.getActiveCoupons();
      setCoupons(data);
    } catch (err) {
      console.error('Error fetching coupons:', err);
      setError('Failed to load offers. Please try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchCoupons(false);
  }, []);

  const copyToClipboard = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert('Success', 'Coupon code copied to clipboard!');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="My Wallet" />
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceSection}>
          <Card style={[styles.balanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.walletIcon, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
                <Wallet color={colors.primary} size={24} />
              </View>
              <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Total Balance</Text>
            </View>
            <Text style={[styles.balanceValue, { color: colors.text }]}>₹1,250.00</Text>
            <View style={styles.cardFooter}>
              <View style={styles.cashbackInfo}>
                <Gift color={colors.warning} size={16} />
                <Text style={styles.cashbackText}>₹150 Cashback included</Text>
              </View>
              <Button title="Add Money" onPress={() => {}} style={styles.addBtn} textStyle={{ fontSize: 12 }} />
            </View>
          </Card>
        </View>

        {/* Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
            <History size={20} color={colors.textSecondary} />
          </View>
          
          {[
            { title: 'Kickoff Arena Booking', date: '12 May, 06:00 PM', amount: '- ₹1,200', type: 'debit' },
            { title: 'Added to Wallet', date: '10 May, 11:30 AM', amount: '+ ₹2,000', type: 'credit' },
            { title: 'Cashback Received', date: '08 May, 09:15 PM', amount: '+ ₹150', type: 'credit' },
          ].map((item, index) => (
            <Card key={index} style={[styles.transactionItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.transactionIcon, item.type === 'credit' ? styles.creditBg : styles.debitBg]}>
                <ArrowUpRight size={20} color={item.type === 'credit' ? colors.primary : colors.danger} />
              </View>
              <View style={styles.transactionDetails}>
                <Text style={[styles.transactionTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>{item.date}</Text>
              </View>
              <Text style={[styles.transactionAmount, item.type === 'credit' ? styles.creditText : styles.debitText]}>
                {item.amount}
              </Text>
            </Card>
          ))}
        </View>

        {/* Offers & Coupons */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Offers & Coupons</Text>
            <Tag size={20} color={colors.primary} />
          </View>
          
          {isLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loaderText, { color: colors.textSecondary }]}>Fetching best deals...</Text>
            </View>
          ) : error ? (
            <Card style={[styles.errorCard, { backgroundColor: colors.card, borderColor: colors.danger + '40' }]}>
              <Info size={24} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.text }]}>{error}</Text>
              <Button title="Retry" onPress={() => fetchCoupons()} variant="outline" style={styles.retryBtn} />
            </Card>
          ) : coupons.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconContainer, { backgroundColor: colors.card }]}>
                <Tag size={40} color={colors.textSecondary} opacity={0.5} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No offers available right now</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Check back later for new turf deals</Text>
            </View>
          ) : (
            coupons.map((coupon) => (
              <Card key={coupon.id} style={[styles.offerCard, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.05)' : 'rgba(34, 197, 94, 0.02)', borderColor: colors.primary }]}>
                <View style={[styles.offerBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.offerBadgeText}>
                    {coupon.discount_type === 'Percentage' ? `${coupon.discount_value}% OFF` : `₹${coupon.discount_value} OFF`}
                  </Text>
                </View>
                <Text style={[styles.offerTitle, { color: colors.text }]}>{coupon.name}</Text>
                <Text style={[styles.offerDesc, { color: colors.textSecondary }]}>{coupon.description || 'Limited time offer! Book your favorite turf now.'}</Text>
                
                <View style={styles.couponDetails}>
                  {coupon.min_booking_amount && (
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                      • Min. booking: ₹{coupon.min_booking_amount}
                    </Text>
                  )}
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    • Valid until: {formatDate(coupon.expires_at)}
                  </Text>
                </View>

                <TouchableOpacity 
                  style={[styles.copyBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => copyToClipboard(coupon.code)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.copyText, { color: colors.primary }]}>CODE: {coupon.code}</Text>
                </TouchableOpacity>
              </Card>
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
  scrollContent: {
    paddingBottom: 40,
  },
  balanceSection: {
    padding: 20,
  },
  balanceCard: {
    padding: 24,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  walletIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 20,
  },
  cashbackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cashbackText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '600',
  },
  addBtn: {
    height: 36,
    paddingHorizontal: 16,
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
    fontSize: 18,
    fontWeight: '800',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    gap: 16,
    borderWidth: 1,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditBg: { backgroundColor: 'rgba(34, 197, 94, 0.1)' },
  debitBg: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '800',
  },
  creditText: { color: PALETTE.light.primary },
  debitText: { color: PALETTE.light.danger },
  offerCard: {
    padding: 24,
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 2,
    marginBottom: 16,
  },
  offerBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 16,
  },
  offerBadgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  offerTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  offerDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  couponDetails: {
    marginBottom: 20,
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  copyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  copyText: {
    color: COLORS.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  loaderContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
  errorCard: {
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    marginVertical: 12,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
    height: 40,
    paddingHorizontal: 24,
  },
});

export default WalletScreen;
