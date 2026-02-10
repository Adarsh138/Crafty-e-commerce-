

// lib/CartContext.tsx

import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

// Product ka type
interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

// Context ka type
interface CartContextType {
  cart: CartItem[];
  addToCart: (product: { id: number; name: string; price: number }) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  totalPrice: number;
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>; 
}

// Default context value
const defaultContextValue: CartContextType = {
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  totalPrice: 0,
  setCart: () => {},
};

// Create context
const CartContext = createContext<CartContextType>(defaultContextValue);

// Custom hook
export const useCart = () => useContext(CartContext);

// Provider
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Total price calculation
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // --- ADD TO CART ---
  const addToCart = (product: { id: number; name: string; price: number }) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);

      if (existingItem) {
        Alert.alert('Item Updated', `${product.name} quantity increased.`);
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      Alert.alert('Item Added', `${product.name} added to cart.`);
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // --- REMOVE FROM CART ---
  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  // --- UPDATE QUANTITY ---
  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalPrice,
        setCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

