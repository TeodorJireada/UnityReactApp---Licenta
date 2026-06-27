import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { NotesProvider } from '../context/NotesContext';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_400Regular, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Manrope_400Regular, Manrope_700Bold } from '@expo-google-fonts/manrope';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_700Bold,
    Manrope_400Regular,
    Manrope_700Bold,
  });

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <NotesProvider>
          <Stack screenOptions={{ 
            headerShown: false, 
            presentation: 'transparentModal',
            animation: 'fade'
          }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="notebook" />
          </Stack>
        </NotesProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}