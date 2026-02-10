

// // app/(app)/cart.tsx - Fixed Images & Added Name

// import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform, Image } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { useCart } from '../../lib/CartContext'; 
// import { Feather, Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { supabase } from '../../lib/supabase';
// import React, { useState } from 'react';

// // ----------------------------------------------------
// // 🎯 CONFIGURATION (Aapki Keys)
// // ----------------------------------------------------
// const EMAILJS_SERVICE_ID = "Adarsh138"; 
// const EMAILJS_TEMPLATE_ID = "template_vx8ygan";
// const EMAILJS_PUBLIC_KEY = "hnrFOgzws7dRpmY2P";
// const EMAILJS_PRIVATE_KEY = "NXrCZHGd_-rMM2Mrcquxa"; 

// // ----------------------------------------------------
// // 🎯 TYPES
// // ----------------------------------------------------
// interface CartItem {
//   id: number;
//   name: string;
//   price: number;
//   quantity: number;
//   image_url?: string; // ✅ Image URL add kiya (Optional rakha taaki crash na ho)
// }

// // ----------------------------------------------------
// // 🎯 CART ITEM COMPONENT
// // ----------------------------------------------------
// const CartItemCard = ({ item }: { item: CartItem }) => {
//   const { updateQuantity, removeFromCart } = useCart();

//   return (
//     <View className="flex-row bg-white p-4 rounded-lg mb-4 shadow-sm items-center border border-gray-200">
      
//       {/* ✅ IMAGE FIX: Agar image hai toh dikhao, nahi toh icon */}
//       {item.image_url ? (
//         <Image 
//           source={{ uri: item.image_url }} 
//           className="w-16 h-16 rounded-lg mr-4 bg-gray-200"
//           resizeMode="cover"
//         />
//       ) : (
//         <View className="w-16 h-16 bg-gray-200 rounded-lg mr-4 justify-center items-center">
//           <Ionicons name="image-outline" size={24} color="#6b7280" />
//         </View>
//       )}

//       <View className="flex-1">
//         <Text className="text-lg font-bold text-gray-800" numberOfLines={1}>{item.name}</Text>
//         <Text className="text-base text-gray-500">₹ {item.price.toLocaleString('en-IN')}</Text>
//       </View>

//       <View className="flex-col items-end">
//         <View className="flex-row items-center mb-2 bg-gray-100 rounded-full">
//           <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} className="p-2">
//             <Feather name="minus" size={16} color="gray" />
//           </TouchableOpacity>
//           <Text className="font-bold text-lg px-2">{item.quantity}</Text>
//           <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} className="p-2">
//             <Feather name="plus" size={16} color="gray" />
//           </TouchableOpacity>
//         </View>
//         <TouchableOpacity onPress={() => removeFromCart(item.id)}>
//           <Text className="text-red-500 text-sm underline">Remove</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// // ----------------------------------------------------
// // 🎯 MAIN SCREEN
// // ----------------------------------------------------
// export default function CartScreen() {
//   const { cart, totalPrice, setCart } = useCart();
//   const router = useRouter();
//   const [isProcessing, setIsProcessing] = useState(false);
  
//   // ✅ New States
//   const [name, setName] = useState(''); // Name ke liye state
//   const [address, setAddress] = useState('');
//   const [phone, setPhone] = useState('');

//   // --- AUTOMATIC EMAIL FUNCTION ---
//   const sendEmailAutomatically = async (orderId: number, userEmail: string) => {
//     const itemsList = cart.map(i => `${i.name} (x${i.quantity})`).join(', ');

//     const templateParams = {
//         user_name: name || "Customer", // ✅ Form wala naam use hoga
//         phone: phone,
//         address: address,
//         total_price: `Rs ${totalPrice}`,
//         message: itemsList,
//         order_id: orderId
//     };

//     try {
//         const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//                 service_id: EMAILJS_SERVICE_ID,
//                 template_id: EMAILJS_TEMPLATE_ID,
//                 user_id: EMAILJS_PUBLIC_KEY,
//                 accessToken: EMAILJS_PRIVATE_KEY,
//                 template_params: templateParams,
//             }),
//         });
//         if (response.ok) console.log("Email Sent Successfully");
//         else console.log("Email Failed", await response.text());
//     } catch (error) {
//         console.error("Email API Error", error);


// app/(app)/cart.tsx - Final Payment Integration

import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../../lib/CartContext'; 
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import React, { useState } from 'react';
// ✅ 1. Razorpay Import
import RazorpayCheckout from 'react-native-razorpay';

// ----------------------------------------------------
// 🎯 CONFIGURATION
// ----------------------------------------------------
const EMAILJS_SERVICE_ID = "Adarsh138"; 
const EMAILJS_TEMPLATE_ID = "template_vx8ygan";
const EMAILJS_PUBLIC_KEY = "hnrFOgzws7dRpmY2P";
const EMAILJS_PRIVATE_KEY = "NXrCZHGd_-rMM2Mrcquxa"; 

// 🔴 APNI RAZORPAY KEY YAHAN DAALO (Test Mode wali)
const RAZORPAY_KEY_ID = "rzp_test_RrAuFEkLKRgiVB"; 

// ----------------------------------------------------
// 🎯 TYPES & COMPONENTS
// ----------------------------------------------------
interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

const CartItemCard = ({ item }: { item: CartItem }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <View className="flex-row bg-white p-4 rounded-lg mb-4 shadow-sm items-center border border-gray-200">
      {item.image_url ? (
        <Image 
          source={{ uri: item.image_url }} 
          className="w-16 h-16 rounded-lg mr-4 bg-gray-200"
          resizeMode="cover"
        />
      ) : (
        <View className="w-16 h-16 bg-gray-200 rounded-lg mr-4 justify-center items-center">
          <Ionicons name="image-outline" size={24} color="#6b7280" />
        </View>
      )}
      <View className="flex-1">
        <Text className="text-lg font-bold text-gray-800" numberOfLines={1}>{item.name}</Text>
        <Text className="text-base text-gray-500">₹ {item.price.toLocaleString('en-IN')}</Text>
      </View>
      <View className="flex-col items-end">
        <View className="flex-row items-center mb-2 bg-gray-100 rounded-full">
          <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} className="p-2">
            <Feather name="minus" size={16} color="gray" />
          </TouchableOpacity>
          <Text className="font-bold text-lg px-2">{item.quantity}</Text>
          <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} className="p-2">
            <Feather name="plus" size={16} color="gray" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => removeFromCart(item.id)}>
          <Text className="text-red-500 text-sm underline">Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ----------------------------------------------------
// 🎯 MAIN SCREEN
// ----------------------------------------------------
export default function CartScreen() {
  const { cart, totalPrice, setCart } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  // --- AUTOMATIC EMAIL FUNCTION ---
  const sendEmailAutomatically = async (orderId: number, userEmail: string) => {
    const itemsList = cart.map(i => `${i.name} (x${i.quantity})`).join(', ');
    const templateParams = {
        user_name: name || "Customer",
        phone: phone,
        address: address,
        total_price: `Rs ${totalPrice}`,
        message: itemsList,
        order_id: orderId
    };

    try {
        await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: EMAILJS_SERVICE_ID,
                template_id: EMAILJS_TEMPLATE_ID,
                user_id: EMAILJS_PUBLIC_KEY,
                accessToken: EMAILJS_PRIVATE_KEY,
                template_params: templateParams,
            }),
        });
    } catch (error) {
        console.error("Email API Error", error);
    }
  };

  // --- 🔴 NEW: PAYMENT BUTTON HANDLER ---
  const handlePaymentStart = async () => {
    if (cart.length === 0) return Alert.alert('Empty Cart', 'Add items first.');
    if (!name.trim() || !address.trim() || !phone.trim()) {
        return Alert.alert('Missing Details', 'Please enter Name, Phone, and Address.');
    }

    setIsProcessing(true);

    // 1. Check User Login
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        Alert.alert('Error', 'Please log in.');
        setIsProcessing(false);
        return;
    }

    // 2. Razorpay Options Setup
    var options = {
      description: 'Payment for Order on Crafty',
      image: 'https://i.imgur.com/3g7nmJC.png', // Optional Logo
      currency: 'INR',
      key: RAZORPAY_KEY_ID, // ✅ Apni Key ID
      amount: totalPrice * 100, // ✅ Amount in Paise (e.g. 100 rs = 10000 paise)
      name: 'Crafty Store',
      prefill: {
        email: user.email,
        contact: phone,
        name: name
      },
      theme: { color: '#dc2626' } // Red color
    }

    // 3. Open Razorpay
    RazorpayCheckout.open(options).then((data: any) => {
      // ✅ SUCCESS: Payment ho gaya!
      // Ab Order Save karo
      placeOrderInDatabase(user, data.razorpay_payment_id);
    }).catch((error: any) => {
      // ❌ FAILED: Payment cancel ya fail hui
      Alert.alert('Payment Failed', `Error: ${error.code} | ${error.description}`);
      setIsProcessing(false);
    });
  };

  // --- ORDER SAVING LOGIC (After Payment) ---
  const placeOrderInDatabase = async (user: any, paymentId: string) => {
    try {
      // 1. SAVE TO SUPABASE
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: totalPrice,
          status: 'Paid', // ✅ Status change kiya
          shipping_address: `${name}, ${address} (Payment ID: ${paymentId})`, // Payment ID bhi save kar li
          phone: phone,
        })
        .select('id')
        .single();

      if (orderError || !orderData) throw new Error(orderError?.message);

      const newOrderId = orderData.id;

      // 2. SAVE ITEMS
      const orderItemsData = cart.map(item => ({
        order_id: newOrderId,
        product_name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItemsData);
      if (itemsError) throw new Error(itemsError.message);

      // 3. SEND EMAIL
      await sendEmailAutomatically(newOrderId, user.email || 'Customer');

      // 4. FINISH
      setCart([]); 
      setName('');
      setAddress('');
      setPhone('');
      setIsProcessing(false);
      
      Alert.alert(
          'Order Successful! 🎉',
          `Payment ID: ${paymentId}\nYour order has been placed.`,
          [{ text: "OK", onPress: () => router.push('/profile-stack/order-history') }]
      );

    } catch (error: any) {
      Alert.alert('Saving Failed', error.message);
      setIsProcessing(false);
    }
  };

  const ListEmpty = () => (
    <View className="flex-1 justify-center items-center mt-20 p-6">
      <Feather name="shopping-cart" size={60} color="#9ca3af" />
      <Text className="text-2xl font-bold text-gray-500 mt-4">Your Cart is Empty</Text>
      <TouchableOpacity onPress={() => router.replace('/home')} className="mt-6 bg-blue-500 p-3 rounded-xl">
        <Text className="text-white font-bold text-lg">Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <View className="p-4 bg-white shadow-md border-b border-gray-200">
        <Text className="text-2xl font-extrabold text-black">Shopping Bag ({cart.length})</Text>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <FlatList
          data={cart}
          keyExtractor={(item) => String(item.id)} 
          renderItem={({ item }) => <CartItemCard item={item} />}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={ListEmpty}
          ListFooterComponent={
            cart.length > 0 ? (
              <View className="mt-4 pb-10">
                 <View className="bg-white p-4 rounded-xl shadow-sm mb-4 border border-gray-200">
                    <Text className="text-gray-700 font-bold mb-2">Shipping Details</Text>
                    <TextInput 
                        className="border border-gray-300 p-3 rounded-lg text-base bg-gray-50 mb-3"
                        placeholder="Full Name"
                        value={name}
                        onChangeText={setName}
                    />
                    <TextInput 
                        className="border border-gray-300 p-3 rounded-lg text-base bg-gray-50 mb-3"
                        placeholder="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                    />
                    <TextInput 
                        className="border border-gray-300 p-3 rounded-lg text-base bg-gray-50 h-24"
                        placeholder="Full Address..."
                        value={address}
                        onChangeText={setAddress}
                        multiline
                    />
                 </View>
                 <View className="bg-white p-4 rounded-xl shadow-lg border border-gray-200">
                    <View className="flex-row justify-between items-center mb-3">
                        <Text className="text-xl text-gray-700">Total:</Text>
                        <Text className="text-2xl font-extrabold text-black">₹ {totalPrice.toLocaleString('en-IN')}</Text>
                    </View>
                    <TouchableOpacity 
                        onPress={handlePaymentStart} // 👈 Updated to Payment Handler
                        disabled={isProcessing} 
                        className={`py-4 rounded-xl items-center ${isProcessing ? 'bg-gray-400' : 'bg-red-600'}`}
                    >
                        {isProcessing ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-xl">PAY & ORDER</Text>}
                    </TouchableOpacity>
                 </View>
              </View>
            ) : null
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}