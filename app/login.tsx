import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  Alert,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ImageBackground,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { supabase } from '../lib/supabase';
import * as Animatable from 'react-native-animatable';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const AnimatableView = Animatable.createAnimatableComponent(View);

// --- Local Asset Import ---
// Confirm karein ki 'LogSign.png' file 'assets' folder mein hai
const backgroundImage = require('../assets/LogSign.png'); 

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const emailBoxRef = useRef(null);
  const passwordBoxRef = useRef(null);

  // --- Updated Login Function with Security Check ---
  const handleLogin = async () => {
    setLoading(true);

    // 1. Supabase se Login maango
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email: email, 
      password: password 
    });

    setLoading(false);

    if (error) {
      // Agar password galat hai ya koi aur error hai
      Alert.alert('Login Failed', error.message);
      return;
    }

    // 2. SECURITY CHECK: Kya Email Verified hai? 🔒
    // Agar 'email_confirmed_at' null hai, matlab banda verified nahi hai.
    if (data.user && !data.user.email_confirmed_at) {
      Alert.alert(
        'Email Not Verified',
        'Please verify your email first. We sent you an OTP.',
        [
          { 
            text: 'OK', 
            // User ko wapas logout kar do taaki session na bane
            onPress: async () => await supabase.auth.signOut() 
          }
        ]
      );
      return; // Yahin ruk jao, Home page par mat bhejo
    }

    // 3. Agar sab sahi hai, toh Home Page par bhejo
    router.replace('/home');
  };

  // --- Input Animation Logic ---
  const expandInput = (ref: any) => {
    ref.current?.animate({
      0: { scale: 1 },
      1: { scale: 1.05 },
    }, 200);
  };

  const collapseInput = (ref: any) => {
    ref.current?.animate({
      0: { scale: 1.05 },
      1: { scale: 1 },
    }, 200);
  };

  return (
    <ImageBackground
      source={backgroundImage} // <--- Local asset use kiya
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar style="light" />
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={{ flex: 1, width: '100%' }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animatable.View animation="fadeInDown" duration={800} style={styles.cardWrapper}>
              <View style={styles.cardOverlay}>
                <Animatable.Text
                  animation="fadeInDown"
                  duration={700}
                  delay={100}
                  style={styles.heading}
                >
                  CRAFTY STORE
                </Animatable.Text>

                <AnimatableView ref={emailBoxRef} style={styles.inputContainer}>
                  <TextInput
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => expandInput(emailBoxRef)}
                    onBlur={() => collapseInput(emailBoxRef)}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.input}
                    placeholderTextColor="#ddd"
                  />
                </AnimatableView>

                <AnimatableView ref={passwordBoxRef} style={styles.inputContainer}>
                  <TextInput
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => expandInput(passwordBoxRef)}
                    onBlur={() => collapseInput(passwordBoxRef)}
                    style={styles.input}
                    placeholderTextColor="#ddd"
                  />
                </AnimatableView>

                <Animatable.View animation="fadeInUp" duration={700} delay={650}>
                  <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.loginText}>LOGIN</Text>
                    )}
                  </TouchableOpacity>
                </Animatable.View>
              </View>
            </Animatable.View>

            <Animatable.View animation="fadeInUp" delay={1000}>
              <TouchableOpacity
                onPress={() => router.push('/signup')} 
                style={{ marginTop: 20 }}
              >
                <Text style={styles.link}>Don't have an account? Sign up</Text>
              </TouchableOpacity>
            </Animatable.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', 
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardWrapper: {
    width: width * 0.9,
  },
  cardOverlay: {
    backgroundColor: 'rgba(255,255,255,0.15)', 
    borderRadius: 20,
    padding: 24,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#fff',
    marginBottom: 30,
    letterSpacing: 2,
  },
  inputContainer: {
    marginBottom: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  input: {
    padding: 16,
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    height: 50,
    justifyContent: 'center',
    marginTop: 10,
  },
  loginText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  link: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 15,
    marginTop: 10,
    textDecorationLine: 'underline',
  },
});