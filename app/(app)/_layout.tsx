
// app/(app)/_layout.tsx (Cleaned Tabs Layout)

import { Tabs } from 'expo-router';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Text, View } from 'react-native';

// NOTE: CartProvider aur Slot ke imports yahan se hata diye gaye hain.

export default function AppLayout() {
  return (
    // Ab ye Tabs component CartProvider ke andar chala gaya hai
    <Tabs 
      screenOptions={{ 
        headerShown: false, 
        tabBarActiveTintColor: '#3b82f6', 
        tabBarInactiveTintColor: '#6b7280', 
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 0,
          paddingTop: 4,
          height: 60, 
        },
        tabBarLabelStyle: {
          fontWeight: '600',
          fontSize: 12,
          marginBottom: 5,
        }
      }}
    >
      {/* 1. HOME Tab */}
      <Tabs.Screen
        name="home" 
        options={{
          title: 'Shop', 
          tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={24} color={color} />,
        }}
      />

      {/* 2. CART Tab */}
      <Tabs.Screen
        name="cart" 
        options={{
          title: 'Cart',
          tabBarIcon: ({ color }) => <Feather name="shopping-cart" size={24} color={color} />,
        }}
      />
      
      {/* 3. PROFILE Tab */}
      <Tabs.Screen
        name="profile" 
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}