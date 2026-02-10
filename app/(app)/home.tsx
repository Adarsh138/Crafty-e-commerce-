

// app/(app)/home.tsx

import { View, Text, TouchableOpacity, Alert, FlatList, Image, ActivityIndicator, ScrollView, Dimensions, TextInput, RefreshControl } from 'react-native'; 
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase'; 
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons'; 

const { width } = Dimensions.get('window');

// 🔴 CONFIGURATION: Apna Admin Email yahan likho
const ADMIN_EMAIL = "nanug238@gmail.com"; 

// ----------------------------------------------------
// PRODUCT INTERFACE AND CARD COMPONENT
// ----------------------------------------------------

interface Product {
  id: number;
  name: string;
  price: number;
  image_url: string;
  in_stock?: boolean; // ✅ Added this for stock check
}

// ✅ NEW PRODUCT CARD (With Sold Out Banner)
const ProductCard = ({ product, isHorizontal }: { product: Product, isHorizontal?: boolean }) => {
  const router = useRouter();
  
  // Agar in_stock undefined hai (purane products), toh maano true hai
  const isOutOfStock = product.in_stock === false; 

  return (
    <TouchableOpacity 
      onPress={() => router.push(`/product/${product.id}`)} 
      className="bg-white rounded-2xl p-3 shadow-md active:opacity-80 border border-gray-200"
      style={{ 
          width: isHorizontal ? width * 0.8 : width / 2 - 24, 
          marginRight: isHorizontal ? 12 : 0, 
          marginBottom: isHorizontal ? 0 : 16,
          opacity: isOutOfStock ? 0.8 : 1 // Thoda dhundhla agar stock nahi hai
      }}
    >
      <View className="relative">
          <Image 
            source={{ uri: product.image_url }} 
            className="w-full h-36 rounded-xl mb-3"
            resizeMode="cover"
          />
          
          {/* 🔴 SOLD OUT OVERLAY */}
          {isOutOfStock && (
            <View className="absolute inset-0 bg-white/60 justify-center items-center rounded-xl">
                <View className="bg-red-600 px-3 py-1 rounded-full transform -rotate-12 shadow-lg">
                    <Text className="text-white font-extrabold text-xs tracking-widest">SOLD OUT</Text>
                </View>
            </View>
          )}
      </View>

      <Text className={`text-lg font-bold ${isOutOfStock ? 'text-gray-400 decoration-line-through' : 'text-gray-900'}`} numberOfLines={1}>
        {product.name}
      </Text>
      
      <Text className={`font-bold text-base mt-1 ${isOutOfStock ? 'text-gray-400' : 'text-green-600'}`}>
        {isOutOfStock ? 'Unavailable' : `₹ ${product.price.toLocaleString('en-IN')}`}
      </Text>
    </TouchableOpacity>
  );
};

// ----------------------------------------------------
// MAIN HOME COMPONENT
// ----------------------------------------------------

export default function HomeUI() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [activeIndex, setActiveIndex] = useState(0); 

  useEffect(() => {
    checkUser();
    fetchProducts(false);
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user && user.email === ADMIN_EMAIL) {
        setIsAdmin(true);
    } else {
        setIsAdmin(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts(true);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (searchQuery.length > 0) return;
    const horizontalData = products.slice(0, 5); 
    if (horizontalData.length > 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        const nextIndex = (activeIndex + 1) % horizontalData.length;
        if (flatListRef.current) {
          flatListRef.current.scrollToIndex({ animated: true, index: nextIndex, viewPosition: 0.5 });
          setActiveIndex(nextIndex);
        }
      }, 3000); 
      return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }
  }, [products, activeIndex, searchQuery]); 

  const fetchProducts = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    const { data, error } = await supabase.from('products').select('*');
    if (error) Alert.alert('Data Error', error.message);
    else setProducts(data as Product[]);
    if (!isRefreshing) setLoading(false);
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const horizontalProducts = products.slice(0, 5); 

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }
  
  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      
      {/* --- HEADER --- */}
      <View className="p-4 bg-white shadow-sm flex-row justify-between items-center">
        <Text className="text-2xl font-extrabold text-black">Shop Dashboard</Text>
        
        {isAdmin && (
            <TouchableOpacity 
                onPress={() => router.push('/admin/add-product')}
                className="bg-black px-3 py-2 rounded-lg"
            >
                <Text className="text-white font-bold text-xs">Admin +</Text>
            </TouchableOpacity>
        )}
      </View>

      {/* SEARCH BAR Section */}
      <View className="px-4 py-2 bg-white border-b border-gray-200">
        <View className="flex-row items-center bg-gray-100 rounded-xl px-3 py-2">
            <Ionicons name="search" size={20} color="gray" />
            <TextInput 
                placeholder="Search products..."
                className="flex-1 ml-2 text-base text-black"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color="gray" />
                </TouchableOpacity>
            )}
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
          {/* Trending Section */}
          {searchQuery.length === 0 && (
            <View className="mt-4">
                <Text className="text-xl font-bold px-4 pb-2 text-gray-800">🔥 Trending Now</Text>
                <FlatList
                    ref={flatListRef} 
                    data={horizontalProducts}
                    keyExtractor={(item) => item.id.toString()}
                    horizontal={true} 
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <View style={{ width: width * 0.8, marginLeft: index === 0 ? 16 : 0, marginRight: 16 }}> 
                            <ProductCard product={item} isHorizontal={true} />
                        </View>
                    )}
                    contentContainerStyle={{ paddingBottom: 16 }}
                    getItemLayout={(data, index) => ({ length: width * 0.8 + 16, offset: (width * 0.8 + 16) * index, index })}
                />
            </View>
          )}
          
          {/* All Products List */}
          <View className="mt-6">
              <Text className="text-xl font-bold px-4 pb-2 text-gray-800">
                  {searchQuery.length > 0 ? `Search Results` : "All Products"}
              </Text>
              <FlatList
                data={filteredProducts} 
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                scrollEnabled={false}
                columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 16 }}
                renderItem={({ item }) => (
                    <View style={{ width: width / 2 - 24 }}> 
                         <ProductCard product={item} isHorizontal={false} />
                    </View>
                )}
                contentContainerStyle={{ paddingHorizontal: 16 }}
                ListEmptyComponent={() => (
                    <View className="items-center py-10"><Text className="text-gray-500">No products found.</Text></View>
                )}
              />
          </View>
          <View className="h-20" /> 
      </ScrollView>
    </SafeAreaView>
  );
}