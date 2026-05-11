import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { User, Wallet, Tag, Bell, HelpCircle, FileText, LogOut, ChevronRight, X, Phone, Mail } from 'lucide-react-native';
import { MainStackParamList } from '../../navigation/types';
import { COLORS, SIZES } from '../../constants/colors';
import Header from '../../components/layout/Header';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../context/ThemeContext';

type NavigationProp = StackNavigationProp<MainStackParamList>;

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, logout, updateProfile, isLoading } = useAuthStore();
  const { colors, isDark } = useTheme();
  
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editMobile, setEditMobile] = useState(user?.mobile || '');

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    
    try {
      await updateProfile({ name: editName });
      setIsEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  };

  const menuItems = [
    { icon: <User size={20} color={colors.primary} />, title: 'Edit Profile', action: () => setIsEditModalVisible(true) },
    { icon: <Wallet size={20} color={colors.primary} />, title: 'My Wallet', action: () => navigation.navigate('Wallet') },
    { icon: <Tag size={20} color={colors.primary} />, title: 'Offers & Coupons', action: () => navigation.navigate('Wallet') },
    { icon: <Bell size={20} color={colors.primary} />, title: 'Notifications', action: () => navigation.navigate('Notifications') },
    { icon: <HelpCircle size={20} color={colors.primary} />, title: 'Help & Support', action: () => navigation.navigate('Support') },
    { icon: <FileText size={20} color={colors.primary} />, title: 'Terms & Privacy', action: () => {} },
  ];

  const userInitial = user?.name ? user.name.substring(0, 2).toUpperCase() : 'JD';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Profile" showBack={false} />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={[styles.avatarText, { color: colors.background }]}>{userInitial}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.editAvatar, { backgroundColor: colors.card, borderColor: colors.background }]} 
              onPress={() => setIsEditModalVisible(true)}
            >
              <Text style={{ fontSize: 12 }}>✏️</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Guest Athlete'}</Text>
          <Text style={[styles.userMobile, { color: colors.textSecondary }]}>+91 {user?.mobile || '9876543210'}</Text>
        </View>

        {/* Menu Items */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={[styles.menuItem, { borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)' }]} 
              onPress={item.action}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.05)' }]}>
                {item.icon}
              </View>
              <Text style={[styles.menuTitle, { color: colors.text }]}>{item.title}</Text>
              <ChevronRight size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <LogOut size={20} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>Linkqs v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Input
                label="Full Name"
                placeholder="Enter your name"
                value={editName}
                onChangeText={setEditName}
                icon={<User size={20} color={colors.textSecondary} />}
              />
              
              <Input
                label="Phone Number"
                placeholder="Enter phone number"
                value={editMobile}
                editable={false}
                icon={<Phone size={20} color={colors.textSecondary} />}
              />

              <Button
                title="Save Changes"
                onPress={handleUpdateProfile}
                isLoading={isLoading}
                style={styles.saveBtn}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '800',
  },
  editAvatar: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  userMobile: {
    fontSize: 14,
  },
  menuSection: {
    paddingHorizontal: 20,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 40,
    paddingVertical: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
  },
  versionContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    maxHeight: '80%',
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  saveBtn: {
    marginTop: 20,
    marginBottom: 40,
  },
});

export default ProfileScreen;
