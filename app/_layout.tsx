// app/_layout.tsx (The True Root Layout)

import { Slot } from 'expo-router';
// Path check karo: lib folder app folder ke barabar mein hai
import { CartProvider } from '../lib/CartContext'; 

export default function RootLayout() {
  return (
    // ✅ CartProvider yahan lag gaya
    <CartProvider> 
      <Slot />
    </CartProvider>
  );
}