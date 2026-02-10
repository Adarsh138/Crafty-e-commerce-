import { AppState } from 'react-native';
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// --- Custom Storage Adapter (SecureStore use karne ke liye) ---
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    SecureStore.deleteItemAsync(key);
  },
};

// --- Keys (Abhi hum yahan paste karenge) ---
const supabaseUrl = "https://kgcjrjdddhirzqpxuutp.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtnY2pyamRkZGhpcnpxcHh1dXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNTM4ODEsImV4cCI6MjA4MDgyOTg4MX0.Ey3lmHEZUInIZtLSN6bY3X9WsjXhXmWkNAjIaYiKcNw";

// --- Initialize Client ---
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// --- App State Listener (Optional: App band hone par data refresh ke liye) ---
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});