import UnityView from '@azesmway/react-native-unity';
import React, { useRef } from 'react';
import { NativeSyntheticEvent, StyleSheet, View } from 'react-native';

export default function Index() {
  const unityRef = useRef(null);

  return (
    <View
      style={styles.container}
      // This tells React Native: "Yes, I want to handle touches here"
      onStartShouldSetResponder={() => true}
      // This ensures the touches are allowed to pass through to children
      pointerEvents="box-none"
    >
      <UnityView
        ref={unityRef}
        style={styles.unity}
        // Force the view to be interactive
        pointerEvents="auto"
        onUnityMessage={(result: NativeSyntheticEvent<{ message: string }>) => {
          console.log("Message from Unity:", result.nativeEvent.message);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black', // Helps debug if Unity fails to render
  },
  unity: {
    flex: 1,
    width: '100%',
    height: '100%',
  }
});