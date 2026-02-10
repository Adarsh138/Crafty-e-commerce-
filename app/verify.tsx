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
import { useRouter, useLocalSearchParams } from 'expo-router'; // Params lene ke liye
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const AnimatableView = Animatable.createAnimatableComponent(View);

export default function VerifyScreen() {
  const router = useRouter();
  
  // Signup page se jo email bheja tha, wo yahan receive karenge
  const { email } = useLocalSearchParams(); 

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const codeBoxRef = useRef(null);

  const handleVerify = async () => {
    if (!code || code.length < 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    
    // --- Supabase OTP Verification Logic ---
    const { data, error } = await supabase.auth.verifyOtp({
      email: email as string,
      token: code,
      type: 'signup' // Signup verification ke liye
    });

    setLoading(false);

    if (error) {
      Alert.alert('Verification Failed', error.message);
    } else {
      Alert.alert('Success', 'Account verified! Logging you in...', [
        { text: 'OK', onPress: () => router.replace('/') } // Home page par bhejo
      ]);
    }
  };

  // Animation Functions
  const expandInput = (ref: any) => {
    ref.current?.animate({ 0: { scale: 1 }, 1: { scale: 1.05 } }, 200);
  };

  const collapseInput = (ref: any) => {
    ref.current?.animate({ 0: { scale: 1.05 }, 1: { scale: 1 } }, 200);
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop' }}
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
          >
            <Animatable.View animation="fadeInDown" duration={800} style={styles.cardWrapper}>
              <View style={styles.cardOverlay}>
                <Animatable.Text animation="fadeInDown" duration={700} delay={100} style={styles.heading}>
                  VERIFY EMAIL
                </Animatable.Text>
                
                <Text style={styles.subText}>
                  Enter the code sent to:
                </Text>
                <Text style={styles.emailText}>{email}</Text>

                {/* OTP Input */}
                <AnimatableView ref={codeBoxRef} style={styles.inputContainer}>
                  <TextInput
                    placeholder="123456"
                    value={code}
                    onChangeText={setCode}
                    onFocus={() => expandInput(codeBoxRef)}
                    onBlur={() => collapseInput(codeBoxRef)}
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.input}
                    placeholderTextColor="#ddd"
                  />
                </AnimatableView>

                {/* Verify Button */}
                <Animatable.View animation="fadeInUp" duration={700} delay={300}>
                  <TouchableOpacity
                    style={styles.loginButton}
                    onPress={handleVerify}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.loginText}>VERIFY & LOGIN</Text>
                    )}
                  </TouchableOpacity>
                </Animatable.View>

              </View>
            </Animatable.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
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
  cardWrapper: { width: width * 0.9 },
  cardOverlay: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center'
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: 2,
  },
  subText: {
    color: '#ddd',
    fontSize: 14,
    marginBottom: 5,
  },
  emailText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  input: {
    padding: 16,
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 5,
  },
  loginButton: {
    width: '100%',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  loginText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});