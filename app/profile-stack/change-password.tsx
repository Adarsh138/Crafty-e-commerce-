// app/profile-stack/change-password.tsx

import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';

export default function ChangePasswordScreen() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in both fields.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);

    // Supabase Update Password Logic
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setLoading(false);

    if (error) {
      Alert.alert('Failed', error.message);
    } else {
      Alert.alert('Success', 'Your password has been updated!');
      router.back(); // Wapas Profile screen par bhejo
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100 p-4">
      <View className="bg-white p-6 rounded-xl shadow-sm mt-4">
        <Text className="text-2xl font-bold text-gray-900 mb-6 text-center">Change Password</Text>

        <Text className="text-gray-600 mb-2 font-semibold">New Password</Text>
        <TextInput
          className="border border-gray-300 p-4 rounded-xl mb-4 text-base bg-gray-50"
          placeholder="Enter new password"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
        />

        <Text className="text-gray-600 mb-2 font-semibold">Confirm Password</Text>
        <TextInput
          className="border border-gray-300 p-4 rounded-xl mb-6 text-base bg-gray-50"
          placeholder="Re-enter new password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity
          onPress={handleChangePassword}
          disabled={loading}
          className={`py-4 rounded-xl items-center ${loading ? 'bg-gray-400' : 'bg-blue-600'}`}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Update Password</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}