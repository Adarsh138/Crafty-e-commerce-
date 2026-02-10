
// app/product/[id].tsx

import { View, Text, Image, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useCart } from '../../lib/CartContext';

// 🔴 CONFIGURATION: Apna Admin Email yahan likho
const ADMIN_EMAIL = "nanug238@gmail.com";

interface Product {
  id: number;
  name: string;
  price: number;
  image_url: string;
  description?: string;
  in_stock: boolean; // ✅ New Field
}

export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [actionLoading, setActionLoading] = useState(false); // For Admin actions buttons

  useEffect(() => {
    checkUser();
    fetchProductDetails();
  }, [id]);

  // 1. Check if current user is Admin
  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user && user.email === ADMIN_EMAIL) {
        setIsAdmin(true);
    }
  };

  const fetchProductDetails = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      Alert.alert('Error', 'Product not found');
      router.back();
    } else {
      setProduct(data as Product);
    }
    setLoading(false);
  };

  // 🔴 ADMIN ACTION: Toggle Stock Status
  const toggleStockStatus = async () => {
    if (!product) return;
    setActionLoading(true);
    const newStatus = !product.in_stock;

    const { error } = await supabase
        .from('products')
        .update({ in_stock: newStatus })
        .eq('id', product.id);

    setActionLoading(false);
    if (error) {
        Alert.alert('Error updating stock', error.message);
    } else {
        setProduct({ ...product, in_stock: newStatus }); // Update UI locally
        Alert.alert('Success', `Product marked as ${newStatus ? 'In Stock' : 'Out of Stock'}`);
    }
  };

  // 🔴 ADMIN ACTION: Delete Product
  const deleteProduct = async () => {
    Alert.alert(
        'Delete Product',
        'Are you sure? This cannot be undone.',
        [
            { text: 'Cancel', style: 'cancel' },
            { 
                text: 'Delete', 
                style: 'destructive',
                onPress: async () => {
                    setActionLoading(true);
                    const { error } = await supabase.from('products').delete().eq('id', id);
                    setActionLoading(false);
                    if (error) {
                        Alert.alert('Delete Failed', error.message);
                    } else {
                        Alert.alert('Deleted', 'Product removed successfully.');
                        router.replace('/home'); // Go back home
                    }
                }
            }
        ]
    );
  };


  if (loading || !product) {
    return <View className="flex-1 justify-center items-center"><ActivityIndicator size="large" color="black" /></View>;
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView>
        {/* Header with Back Button */}
        <View className="flex-row justify-between items-center p-4 absolute z-10 w-full">
            <TouchableOpacity onPress={() => router.back()} className="bg-white/80 p-2 rounded-full">
                 <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
        </View>

        {/* Product Image */}
        <View className="relative">
            <Image source={{ uri: product.image_url }} className="w-full h-96 bg-gray-100" resizeMode="cover" />
            {!product.in_stock && (
                <View className="absolute bottom-0 w-full bg-red-600 p-2 items-center">
                    <Text className="text-white font-bold uppercase tracking-wider">Out of Stock</Text>
                </View>
            )}
        </View>

        <View className="p-5 rounded-t-3xl -mt-10 bg-white shadow-[0_-5px_15px_rgba(0,0,0,0.1)]">
          
          {/* 🔴 ADMIN CONTROLS SECTION */}
          {isAdmin && (
              <View className="mb-6 p-4 bg-gray-100 rounded-xl border border-gray-300">
                  <Text className="text-center font-bold mb-3 text-gray-700">⚠️ Admin Controls</Text>
                  {actionLoading ? <ActivityIndicator /> : (
                    <View className="flex-row justify-between gap-4">
                        <TouchableOpacity 
                            onPress={toggleStockStatus}
                            className={`flex-1 p-3 rounded-lg items-center ${product.in_stock ? 'bg-orange-100' : 'bg-green-100'}`}
                        >
                            <Text className={`${product.in_stock ? 'text-orange-800' : 'text-green-800'} font-semibold`}>
                                {product.in_stock ? 'Mark Out of Stock' : 'Mark In Stock'}
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            onPress={deleteProduct}
                            className="flex-1 bg-red-100 p-3 rounded-lg items-center"
                        >
                             <Text className="text-red-800 font-semibold">Delete Product</Text>
                        </TouchableOpacity>
                    </View>
                  )}
              </View>
          )}

          <View className="flex-row justify-between items-start">
             <View className="flex-1 mr-4">
                <Text className="text-2xl font-extrabold text-gray-900">{product.name}</Text>
             </View>
             <Text className="text-2xl font-bold text-green-700">₹ {product.price.toLocaleString('en-IN')}</Text>
          </View>
          
          <Text className="mt-6 text-lg font-bold text-gray-800">Description</Text>
          <Text className="mt-2 text-gray-600 leading-6 text-base">
            {product.description || "This is a premium quality product. Get it before it's gone!"}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom "Add to Cart" Bar */}
      <View className="p-4 bg-white border-t border-gray-100 flex-row items-center">
         <TouchableOpacity className="p-3 border border-gray-300 rounded-xl mr-4">
            <Feather name="heart" size={24} color="black" />
         </TouchableOpacity>
         
         <TouchableOpacity 
            onPress={() => addToCart({ id: product.id, name: product.name, price: product.price, image_url: product.image_url, quantity: 1 })}
            disabled={!product.in_stock} // ✅ Disable if out of stock
            className={`flex-1 flex-row justify-center items-center p-4 rounded-xl ${product.in_stock ? 'bg-black' : 'bg-gray-400'}`}
         >
            <Ionicons name="cart-outline" size={24} color="white" className="mr-2" />
            <Text className="text-white font-bold text-lg ml-2">
                {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
            </Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}