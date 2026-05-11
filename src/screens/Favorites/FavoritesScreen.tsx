import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import { TURFS } from '../../constants/dummyData';
import Header from '../../components/layout/Header';
import TurfCard from '../../components/cards/TurfCard';

type NavigationProp = StackNavigationProp<MainStackParamList>;

const FavoritesScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <Header title="Favorites" showBack={false} />
      
      <FlatList
        data={TURFS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>❤️</Text>
            <Text style={styles.emptyText}>Your favorites list is empty</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TurfCard 
            turf={item as any} 
            onPress={() => navigation.navigate('TurfDetails', { id: item.id })}
            onQuickBook={() => navigation.navigate('SlotSelection', { id: item.id })}
          />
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
    paddingBottom: 100,
    paddingTop: 10,
  },
  emptyContainer: {
    paddingTop: 100,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
});

export default FavoritesScreen;
