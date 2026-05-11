import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Bell, CheckCircle2, Tag, Info } from 'lucide-react-native';
import { COLORS, SIZES } from '../../constants/colors';
import { NOTIFICATIONS } from '../../constants/dummyData';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';

const NotificationsScreen = () => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'confirmation':
        return <CheckCircle2 size={20} color={COLORS.primary} />;
      case 'offer':
        return <Tag size={20} color={COLORS.warning} />;
      default:
        return <Info size={20} color={COLORS.info} />;
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Notifications" />
      
      <FlatList
        data={NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card style={styles.notificationCard}>
            <View style={styles.iconContainer}>
              {getIcon(item.type)}
            </View>
            <View style={styles.content}>
              <View style={styles.header}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.time}>{item.timestamp}</Text>
              </View>
              <Text style={styles.message}>{item.message}</Text>
            </View>
          </Card>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 10,
  },
  notificationCard: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  time: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  message: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});

export default NotificationsScreen;
