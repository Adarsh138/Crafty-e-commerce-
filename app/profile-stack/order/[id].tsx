// app/profile-stack/order/[id].tsx

import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../../lib/supabase'; // Path confirmed
import { useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';

interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
}

interface OrderDetail {
  id: number;
  total_amount: number;
  created_at: string;
  status: string;
  items: OrderItem[];
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrderDetails(String(id));
    }
  }, [id]);

  const fetchOrderDetails = async (orderId: string) => {
    setLoading(true);

    // 1. Order aur Order Items dono ko fetch karo (join use karke)
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, total_amount, created_at, status,
        items:order_items ( product_name, quantity, unit_price )
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      Alert.alert('Error', 'Could not fetch order details: ' + error.message);
      setOrderDetail(null);
    } else if (data) {
      // Data ko OrderDetail type mein convert karo
      setOrderDetail({
        ...data,
        items: data.items as OrderItem[]
      } as OrderDetail);
    }
    setLoading(false);
  };


  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-4 text-gray-600">Loading Order...</Text>
      </View>
    );
  }

  if (!orderDetail) {
    return (
      <View className="flex-1 justify-center items-center bg-white p-6">
        <Text className="text-xl text-red-500 font-bold">Order Not Found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <View className="p-4 bg-white shadow-md border-b border-gray-200 flex-row justify-between">
        <Text className="text-2xl font-extrabold text-black">Order #{orderDetail.id}</Text>
        <Text className={`text-xl font-bold ${orderDetail.status === 'Delivered' ? 'text-green-600' : 'text-orange-500'}`}>
            {orderDetail.status}
        </Text>
      </View>

      <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
        
        {/* Summary Card */}
        <View className="bg-white p-4 rounded-xl shadow-sm mb-4">
            <Text className="text-base text-gray-500">
                Placed on: {new Date(orderDetail.created_at).toLocaleString()}
            </Text>
            <View className="flex-row justify-between items-center mt-2 border-t border-gray-100 pt-2">
                <Text className="text-xl font-bold text-gray-900">Total Amount:</Text>
                <Text className="text-2xl font-extrabold text-green-600">
                    ₹ {orderDetail.total_amount.toLocaleString('en-IN')}
                </Text>
            </View>
        </View>

        {/* Items List */}
        <Text className="text-lg font-bold text-gray-700 mt-4 mb-2">Items Ordered ({orderDetail.items.length})</Text>
        {orderDetail.items.map((item, index) => (
            <View key={item.id || index} className="bg-white p-4 rounded-lg mb-2 flex-row justify-between items-center">
                <View className="flex-1">
                    <Text className="text-lg font-semibold text-gray-800" numberOfLines={1}>
                        {item.product_name}
                    </Text>
                    <Text className="text-sm text-gray-500">
                        Qty: {item.quantity} x ₹{item.unit_price}
                    </Text>
                </View>
                <Text className="text-lg font-extrabold text-gray-900">
                    ₹ {(item.quantity * item.unit_price).toLocaleString('en-IN')}
                </Text>
            </View>
        ))}

        {/* Footer/Action */}
        <View className="h-20"></View>
      </ScrollView>
    </SafeAreaView>
  );
}