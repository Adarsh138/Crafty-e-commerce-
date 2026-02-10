

// // app/admin/add-product.tsx

// import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Image } from 'react-native';
// import { useRouter } from 'expo-router';
// import React, { useState } from 'react';
// import { supabase } from '../../lib/supabase';
// import { Ionicons } from '@expo/vector-icons';
// import { SafeAreaView } from 'react-native-safe-area-context';
// // ✅ New Imports for Image
// import * as ImagePicker from 'expo-image-picker';
// import { decode } from 'base64-arraybuffer';

// export default function AddProduct() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);

//   // Form States
//   const [name, setName] = useState('');
//   const [price, setPrice] = useState('');
  
//   // ✅ Image States
//   const [imageUri, setImageUri] = useState<string | null>(null); // Phone mein dikhane ke liye
//   const [imageBase64, setImageBase64] = useState<string | null>(null); // Upload karne ke liye

//   // 1. Gallery Kholne ka Function 📸
//   const pickImage = async () => {
//     let result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ['images'], // Updated for new Expo version
//       allowsEditing: true,    // Crop option
//       aspect: [4, 3],         // Image size ratio
//       quality: 0.5,           // Thodi quality kam rakhi taaki upload fast ho
//       base64: true,           // ✅ Upload ke liye zaroori hai
//     });

//     if (!result.canceled) {
//       setImageUri(result.assets[0].uri);
//       setImageBase64(result.assets[0].base64 || null);
//     }
//   };

//   // 2. Main Add Product Function
//   const handleAddProduct = async () => {
//     if (!name || !price || !imageBase64) {
//       Alert.alert('Error', 'Please fill name, price and select an image.');
//       return;
//     }

//     setLoading(true);

//     try {
//         // --- STEP A: Image Upload Karo ---
//         const fileName = `${Date.now()}.jpg`; // Unique naam banaya
//         const fileData = decode(imageBase64); // Base64 ko binary mein badla

//         const { data: uploadData, error: uploadError } = await supabase
//             .storage
//             .from('product-images') // Bucket ka naam
//             .upload(fileName, fileData, {
//                 contentType: 'image/jpeg',
//                 upsert: false
//             });

//         if (uploadError) throw new Error('Image Upload Failed: ' + uploadError.message);

//         // --- STEP B: Image ka Public URL maango ---
//         const { data: urlData } = supabase
//             .storage
//             .from('product-images')
//             .getPublicUrl(fileName);

//         const finalImageUrl = urlData.publicUrl;

//         // --- STEP C: Product Database mein daalo ---
//         const { error: dbError } = await supabase
//             .from('products')
//             .insert({
//                 name: name,
//                 price: parseFloat(price),
//                 image_url: finalImageUrl, // ✅ Ab Google link nahi, apna link jayega
//                 in_stock: true,
//             });

//         if (dbError) throw new Error(dbError.message);

//         // Success! 🎉
//         Alert.alert('Success', 'Product Added with Image! 📸');
//         setName('');
//         setPrice('');
//         setImageUri(null);
//         setImageBase64(null);
        
//     } catch (error: any) {
//         Alert.alert('Error', error.message);
//     } finally {
//         setLoading(false);
//     }
//   };

//   return (
//     <SafeAreaView className="flex-1 bg-white">
//       <View className="p-4 border-b border-gray-200 flex-row items-center">
//         <TouchableOpacity onPress={() => router.back()}>
//             <Ionicons name="arrow-back" size={24} color="black" />
//         </TouchableOpacity>
//         <Text className="text-xl font-bold ml-4">Add New Product</Text>
//       </View>

//       <ScrollView className="p-5">
        
//         {/* --- IMAGE PICKER UI --- */}
//         <Text className="text-gray-700 font-bold mb-2">Product Image</Text>
//         <TouchableOpacity 
//             onPress={pickImage}
//             className="h-48 bg-gray-100 rounded-xl border border-dashed border-gray-400 justify-center items-center mb-6 overflow-hidden"
//         >
//             {imageUri ? (
//                 <Image source={{ uri: imageUri }} className="w-full h-full" resizeMode="cover" />
//             ) : (
//                 <View className="items-center">
//                     <Ionicons name="camera-outline" size={40} color="gray" />
//                     <Text className="text-gray-500 mt-2">Tap to Select from Gallery</Text>
//                 </View>
//             )}
//         </TouchableOpacity>

//         <Text className="text-gray-700 font-bold mb-2">Product Name</Text>
//         <TextInput 
//           className="border border-gray-300 rounded-xl p-4 mb-4 text-base bg-gray-50"
//           placeholder="e.g. Smart Watch"
//           value={name}
//           onChangeText={setName}
//         />

//         <Text className="text-gray-700 font-bold mb-2">Price (₹)</Text>
//         <TextInput 
//           className="border border-gray-300 rounded-xl p-4 mb-8 text-base bg-gray-50"
//           placeholder="e.g. 1500"
//           keyboardType="numeric"
//           value={price}
//           onChangeText={setPrice}
//         />

//         <TouchableOpacity 
//           onPress={handleAddProduct}
//           disabled={loading}
//           className={`p-4 rounded-xl items-center shadow-md ${loading ? 'bg-gray-400' : 'bg-black'}`}
//         >
//           {loading ? (
//             <View className="flex-row items-center">
//                 <ActivityIndicator color="white" className="mr-2" />
//                 <Text className="text-white font-bold text-lg">UPLOADING...</Text>
//             </View>
//           ) : (
//             <Text className="text-white font-bold text-lg">ADD PRODUCT</Text>
//           )}
//         </TouchableOpacity>

//       </ScrollView>
//     </SafeAreaView>
//   );
// }








// app/admin/add-product.tsx

import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';

export default function AddProduct() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form States
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState(''); // ✅ New Description State
  
  // Image States
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  // 1. Gallery Kholne ka Function 📸
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
    }
  };

  // 2. Main Add Product Function
  const handleAddProduct = async () => {
    if (!name || !price || !imageBase64) {
      Alert.alert('Error', 'Please fill Name, Price and select an Image.');
      return;
    }

    setLoading(true);

    try {
        // --- STEP A: Image Upload Karo ---
        const fileName = `${Date.now()}.jpg`;
        const fileData = decode(imageBase64);

        const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from('product-images')
            .upload(fileName, fileData, {
                contentType: 'image/jpeg',
                upsert: false
            });

        if (uploadError) throw new Error('Image Upload Failed: ' + uploadError.message);

        // --- STEP B: Image ka Public URL maango ---
        const { data: urlData } = supabase
            .storage
            .from('product-images')
            .getPublicUrl(fileName);

        const finalImageUrl = urlData.publicUrl;

        // --- STEP C: Product Database mein daalo ---
        const { error: dbError } = await supabase
            .from('products')
            .insert({
                name: name,
                price: parseFloat(price),
                description: description, // ✅ Description database mein bheja
                image_url: finalImageUrl,
                in_stock: true,
            });

        if (dbError) throw new Error(dbError.message);

        // Success! 🎉
        Alert.alert('Success', 'Product Added Successfully! 📸');
        setName('');
        setPrice('');
        setDescription(''); // Reset description
        setImageUri(null);
        setImageBase64(null);
        
    } catch (error: any) {
        Alert.alert('Error', error.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="p-4 border-b border-gray-200 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-xl font-bold ml-4">Add New Product</Text>
      </View>

      <ScrollView className="p-5">
        
        {/* --- IMAGE PICKER UI --- */}
        <Text className="text-gray-700 font-bold mb-2">Product Image</Text>
        <TouchableOpacity 
            onPress={pickImage}
            className="h-48 bg-gray-100 rounded-xl border border-dashed border-gray-400 justify-center items-center mb-6 overflow-hidden"
        >
            {imageUri ? (
                <Image source={{ uri: imageUri }} className="w-full h-full" resizeMode="cover" />
            ) : (
                <View className="items-center">
                    <Ionicons name="camera-outline" size={40} color="gray" />
                    <Text className="text-gray-500 mt-2">Tap to Select from Gallery</Text>
                </View>
            )}
        </TouchableOpacity>

        {/* --- NAME --- */}
        <Text className="text-gray-700 font-bold mb-2">Product Name</Text>
        <TextInput 
          className="border border-gray-300 rounded-xl p-4 mb-4 text-base bg-gray-50"
          placeholder="e.g. Smart Watch"
          value={name}
          onChangeText={setName}
        />

        {/* --- PRICE --- */}
        <Text className="text-gray-700 font-bold mb-2">Price (₹)</Text>
        <TextInput 
          className="border border-gray-300 rounded-xl p-4 mb-4 text-base bg-gray-50"
          placeholder="e.g. 1500"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />

        {/* --- DESCRIPTION (NEW) --- */}
        <Text className="text-gray-700 font-bold mb-2">Description</Text>
        <TextInput 
          className="border border-gray-300 rounded-xl p-4 mb-8 text-base bg-gray-50 h-32"
          placeholder="Enter product details..."
          multiline={true}          // ✅ Multiple lines allowed
          textAlignVertical="top"   // ✅ Typing upar se shuru hogi
          value={description}
          onChangeText={setDescription}
        />

        {/* --- SUBMIT BUTTON --- */}
        <TouchableOpacity 
          onPress={handleAddProduct}
          disabled={loading}
          className={`p-4 rounded-xl items-center shadow-md mb-10 ${loading ? 'bg-gray-400' : 'bg-black'}`}
        >
          {loading ? (
            <View className="flex-row items-center">
                <ActivityIndicator color="white" className="mr-2" />
                <Text className="text-white font-bold text-lg">UPLOADING...</Text>
            </View>
          ) : (
            <Text className="text-white font-bold text-lg">ADD PRODUCT</Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}