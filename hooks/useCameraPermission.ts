import { useState, useEffect } from 'react';
import { PermissionsAndroid, Platform, AppState } from 'react-native';

export function useCameraPermission() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  // Request Camera Permission on mount
  useEffect(() => {
    const requestCameraPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: "Camera Permission Required",
              message: "AR Anatomy needs access to your camera to map the floor and place the 3D model.",
              buttonNeutral: "Ask Me Later",
              buttonNegative: "Cancel",
              buttonPositive: "OK"
            }
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            setHasCameraPermission(false);
          } else {
            setHasCameraPermission(true);
          }
        } catch (err) {
          console.warn(err);
        }
      } else {
        // Fallback for non-Android platforms
        setHasCameraPermission(true);
      }
    };
    requestCameraPermission();
  }, []);

  // Re-check permission when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active' && Platform.OS === 'android') {
        const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
        if (granted) {
          setHasCameraPermission(true);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return { hasCameraPermission, setHasCameraPermission };
}
