

// app/(app)/profile.tsx

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.auth.getUser();
      const user = (data as any)?.user;
      if (!user) {
        router.replace('/welcome');
        return;
      }
      const profile: UserProfile = {
        id: user.id,
        email: user.email ?? 'N/A',
        full_name: (user.user_metadata?.full_name as string) ?? 'Set Your Name',
      };
      setUserProfile(profile);
      setFullName(profile.full_name);
    } catch (err: any) {
      console.error('fetchUserProfile error', err);
      Alert.alert('Error', 'Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    const trimmed = fullName.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter a name.');
      return;
    }
    if (trimmed === userProfile?.full_name) {
      Alert.alert('Error', 'Please enter a different name.');
      return;
    }

    try {
      setIsUpdating(true);
      const { error } = await supabase.auth.updateUser({
        data: { full_name: trimmed }
      });
      if (error) {
        throw error;
      }
      // optimistic update
      setUserProfile(prev => prev ? { ...prev, full_name: trimmed } : prev);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (err: any) {
      console.error('update error', err);
      Alert.alert('Update Failed', err?.message ?? 'An error occurred.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('signOut error', err);
    } finally {
      router.replace('/welcome');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 12, color: '#6b7280' }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👤 My Account</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <Ionicons name="person-circle-outline" size={80} color="#3b82f6" />
            <Text style={styles.nameText}>{userProfile?.full_name}</Text>
            <Text style={styles.emailText}>{userProfile?.email}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Update Profile</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter new full name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              editable={!isUpdating}
            />

            <TouchableOpacity
              onPress={handleUpdateProfile}
              disabled={isUpdating}
              style={[
                styles.saveBtn,
                isUpdating ? styles.saveBtnDisabled : styles.saveBtnActive
              ]}
              accessibilityLabel="Save Changes"
            >
              {isUpdating ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
            </TouchableOpacity>
          </View>

          <View style={{ width: '100%', marginTop: 16 }}>
            <Text style={styles.sectionTitleSmall}>Account Settings</Text>

            {/* ✅ UPDATED: Link to Change Password Screen */}
            <TouchableOpacity
              onPress={() => router.push('/profile-stack/change-password')}
              style={styles.linkRow}
            >
              <Text>Change Password</Text>
              <Feather name="chevron-right" size={20} color="gray" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/profile-stack/order-history')}
              style={styles.linkRow}
            >
              <Text>Order History</Text>
              <Feather name="chevron-right" size={20} color="gray" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  header: { padding: 12, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  logoutBtn: { padding: 8, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8 },
  logoutText: { color: '#dc2626', fontSize: 13 },
  scrollContent: { padding: 16, alignItems: 'center', flexGrow: 1 },
  profileCard: { backgroundColor: '#fff', padding: 18, borderRadius: 14, width: '100%', alignItems: 'center', marginBottom: 12 },
  nameText: { marginTop: 10, fontSize: 20, fontWeight: '800', color: '#111827' },
  emailText: { fontSize: 14, color: '#6b7280' },

  section: { width: '100%', backgroundColor: '#fff', padding: 16, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.03, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#d1d5db', padding: 12, borderRadius: 10, backgroundColor: '#f9fafb', marginBottom: 12, fontSize: 16 },
  saveBtn: { paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  saveBtnActive: { backgroundColor: '#16a34a' },
  saveBtnDisabled: { backgroundColor: '#9ca3af', opacity: 0.9 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  sectionTitleSmall: { fontSize: 14, fontWeight: '700', marginBottom: 8, color: '#374151' },
  linkRow: { backgroundColor: '#fff', padding: 14, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }
});