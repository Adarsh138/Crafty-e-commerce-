
import { View, Text, ImageBackground, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router'; 
import { StatusBar } from 'expo-status-bar';
import * as Animatable from 'react-native-animatable';



export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      
      <ImageBackground 
        source={require('../assets/welcome.png')} 
        className="flex-1 justify-end"
        resizeMode="cover"
      >
        <View className="flex-1 bg-black/40 justify-end pb-12 px-6">
          
          <Animatable.View animation="fadeInUp" duration={1000} delay={300}>
            <Text className="text-white text-5xl font-bold mb-2">Crafty Store</Text>
            <Text className="text-gray-200 text-lg mb-8">
              Discover the best fashion trends & styles.
            </Text>
          </Animatable.View>

          <Animatable.View animation="fadeInUp" duration={1000} delay={600} className="space-y-4">
            
            <TouchableOpacity 
              onPress={() => router.push('/login')} 
              className="bg-white py-4 rounded-xl items-center shadow-lg active:bg-gray-200"
            >
              <Text className="text-black font-bold text-lg tracking-widest">LOGIN</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => router.push('/signup')} 
              className="border-2 border-white py-4 rounded-xl items-center active:bg-white/20"
            >
              <Text className="text-white font-bold text-lg tracking-widest">SIGN UP</Text>
            </TouchableOpacity>

          </Animatable.View>

        </View>
      </ImageBackground>
    </View>
  );
}