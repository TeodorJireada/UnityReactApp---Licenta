import UnityView from '@azesmway/react-native-unity';
import React, { useRef } from 'react';
import { NativeSyntheticEvent, View } from 'react-native';

export default function Index() {
  const unityRef = useRef(null);

  return (
    <View style={{ flex: 1 }}>
      <UnityView
        ref={unityRef}
        style={{ flex: 1 }}
        onUnityMessage={(result: NativeSyntheticEvent<{ message: string }>) => {
          console.log(result.nativeEvent.message);
        }}
      />
    </View>
  );
}