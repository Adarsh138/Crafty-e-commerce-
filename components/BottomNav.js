

import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { DarkModeContext } from '../../../Craftyy/Craftyy/contexts/DarkModeContext';

export default function BottomNav({ navigation, handleLogout }) {
  const { darkMode } = useContext(DarkModeContext);

  const backgroundColor = darkMode ? '#000' : '#fff';
  const textColor = darkMode ? '#fff' : '#333';
  const borderTopColor = darkMode ? '#444' : '#ddd';

  return (
    <View style={[styles.navBar, { backgroundColor, borderTopColor }]}>
      {/* Home */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('Home')}
      >
        <Icon name="home-outline" size={24} color="#0a8" />
        <Text style={[styles.navText, { color: textColor }]}>Home</Text>
      </TouchableOpacity>

      {/* Cart */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('Cart')}
      >
        <Icon name="cart-outline" size={24} color="#0a8" />
        <Text style={[styles.navText, { color: textColor }]}>Cart</Text>
      </TouchableOpacity>

      {/* Settings */}
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => navigation.navigate('Settings')}
      >
        <Icon name="settings-outline" size={24} color="#0a8" />
        <Text style={[styles.navText, { color: textColor }]}>Settings</Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity style={styles.navItem} onPress={handleLogout}>
        <Icon name="log-out-outline" size={24} color="#0a8" />
        <Text style={[styles.navText, { color: textColor }]}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    zIndex: 1000,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 12,
    marginTop: 4,
  },
});

