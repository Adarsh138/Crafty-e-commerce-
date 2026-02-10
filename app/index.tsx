import { View, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useRouter } from 'expo-router';

export default function IndexManager() {
  const router = useRouter();
  
  // Logic to check session and redirect
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      router.replace('/home'); 
    } else {
      router.replace('/welcome'); 
    }
  };

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size="large" color="#0000ff" />
    </View>
  );
}