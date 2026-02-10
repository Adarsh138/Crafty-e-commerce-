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
import { useRouter } from 'expo-router'; // Navigation hook
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const AnimatableView = Animatable.createAnimatableComponent(View);

// --- Local Asset Import ---
// Confirm karein ki 'LogSign.png' file 'assets' folder mein hai
const backgroundImage = require('../assets/LogSign.png'); 

export default function SignupScreen() {
  const router = useRouter(); 
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const fullNameBoxRef = useRef(null);
  const emailBoxRef = useRef(null);
  const passwordBoxRef = useRef(null);

  const handleSignup = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    // Supabase Signup Logic
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }, // Name bhi save hoga
      },
    });
    setLoading(false);

    if (error) {
      Alert.alert('Signup failed', error.message);
    } else {
      // OTP Logic Added: Alert dikhao fir Verify page par bhejo
      Alert.alert(
        'OTP Sent!',
        'Please check your email for the verification code.',
        [
          { 
            text: 'OK', 
            onPress: () => router.push({ pathname: '/verify', params: { email: email } }) 
          }
        ]
      );
    }
  };

  // Animation Functions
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
                  SIGN UP
                </Animatable.Text>

                {/* Full Name Input */}
                <AnimatableView ref={fullNameBoxRef} style={styles.inputContainer}>
                  <TextInput
                    placeholder="Full Name"
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => expandInput(fullNameBoxRef)}
                    onBlur={() => collapseInput(fullNameBoxRef)}
                    autoCapitalize="words"
                    style={styles.input}
                    placeholderTextColor="#ddd"
                  />
                </AnimatableView>

                {/* Email Input */}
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

                {/* Password Input */}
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

                {/* Submit Button */}
                <Animatable.View animation="fadeInUp" duration={700} delay={650}>
                  <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleSignup}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.loginText}>Sign Up</Text>
                    )}
                  </TouchableOpacity>
                </Animatable.View>
              </View>
            </Animatable.View>

            {/* Link to Login */}
            <Animatable.View animation="fadeInUp" delay={1000}>
              <TouchableOpacity
                onPress={() => router.push('/login')} 
                style={styles.linkWrapper}
              >
                <Text style={styles.link}>Already have an account? Login</Text>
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
  linkWrapper: {
    marginTop: 20,
  },
  link: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});