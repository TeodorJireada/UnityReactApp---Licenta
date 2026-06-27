import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, PermissionsAndroid, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../themes/theme';

interface CameraPermissionScreenProps {
  onPermissionGranted: () => void;
}

export function CameraPermissionScreen({ onPermissionGranted }: CameraPermissionScreenProps) {
  const handleCheckAgain = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted) onPermissionGranted();
    }
  };

  return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
      <Ionicons name="camera-outline" size={64} color={Theme.colors.primary} />
      <Text style={{ color: Theme.text.color, fontFamily: Theme.fonts.title, fontSize: 24, textAlign: 'center', marginTop: 20 }}>
        Camera Access Required
      </Text>
      <Text style={{ color: 'rgba(255, 255, 255, 0.7)', fontFamily: Theme.fonts.content, fontSize: 16, textAlign: 'center', marginTop: 12, marginBottom: 40, lineHeight: 24 }}>
        This AR application requires camera access to map your room. Please grant the permission in your device settings to continue.
      </Text>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <TouchableOpacity 
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', paddingHorizontal: 24, paddingVertical: 16, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}
          onPress={handleCheckAgain}
        >
          <Text style={{ color: Theme.text.color, fontFamily: Theme.fonts.title, fontSize: 16 }}>Check Again</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={{ backgroundColor: Theme.colors.primary, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 30 }}
          onPress={() => Linking.openSettings()}
        >
          <Text style={{ color: Theme.colors.background, fontFamily: Theme.fonts.title, fontSize: 16 }}>Open Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' }
});
