import UnityView from '@azesmway/react-native-unity';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { NativeSyntheticEvent, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { LayerMenu } from '../components/LayerMenu';
import { MoveButton } from '../components/MoveButton';
import { ScanningOverlay } from '../components/ScanningOverlay';
import { SplitButton } from '../components/SplitButton';
import { TutorialOverlay } from '../components/TutorialOverlay';
import { CameraPermissionScreen } from '../components/CameraPermissionScreen';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { useTutorial } from '../hooks/useTutorial';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';

interface UnityBridge {
  postMessage: (gameObject: string, methodName: string, message: string) => void;
  pauseUnity?: (pause: boolean) => void;
  resumeUnity?: () => void;
}

export default function ARScreen() {
  const unityRef = useRef<UnityBridge>(null);
  const router = useRouter();
  const isFocused = useIsFocused();

  const [isUnityReady, setIsUnityReady] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMoveMode, setIsMoveMode] = useState(false);
  const [isSplitView, setIsSplitView] = useState(false);
  const [isModelPlaced, setIsModelPlaced] = useState(false);
  const [isPlaneDetected, setIsPlaneDetected] = useState(false);

  const { hasCameraPermission, setHasCameraPermission } = useCameraPermission();
  const {
    isTutorialActive,
    setIsTutorialActive,
    showTutorialPrompt,
    setShowTutorialPrompt,
    finishTutorial,
    debugResetTutorial
  } = useTutorial();

  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [selectedPart, setSelectedPart] = useState('');

  const handleLayerChange = (index: number) => {
    unityRef.current?.postMessage('XR Origin', 'ReceiveLayerIndexFromRN', index.toString());
    setIsDropdownOpen(false);
  };

  const isMoveModeRef = useRef(false);

  const handleToggleMove = () => {
    const newMoveMode = !isMoveMode;
    setIsMoveMode(newMoveMode);
    isMoveModeRef.current = newMoveMode;

    if (newMoveMode) {
      setIsBottomSheetOpen(false);
    }

    unityRef.current?.postMessage('XR Origin', 'ToggleMoveMode', '');
  };

  const handleToggleSplit = () => {
    setIsSplitView(!isSplitView);
    unityRef.current?.postMessage('XR Origin', 'ToggleSplitView', '');
  };

  const handleToggleSkeleton = (visible: boolean) => {
    unityRef.current?.postMessage('XR Origin', 'SetShowSkeleton', visible.toString());
  };

  const handleRemoveModel = () => {
    unityRef.current?.postMessage('XR Origin', 'RemoveModel', '');
    setIsModelPlaced(false);
    setIsPlaneDetected(false);
    setIsMoveMode(false);
    isMoveModeRef.current = false;
  };

  useEffect(() => {
    if (unityRef.current) {
      if (!isFocused && typeof unityRef.current.pauseUnity === 'function') {
        unityRef.current.pauseUnity(true);
      } else if (isFocused && typeof unityRef.current.resumeUnity === 'function') {
        unityRef.current.resumeUnity();
      }
    }
  }, [isFocused]);

  useEffect(() => {
    if (isFocused && hasCameraPermission && !isUnityReady) {
      const timer = setTimeout(() => setIsUnityReady(true), 7000);
      return () => clearTimeout(timer);
    }
  }, [isFocused, hasCameraPermission, isUnityReady]);

  if (hasCameraPermission === null) {
    return <View style={[styles.container, { backgroundColor: 'black' }]} />;
  }

  if (hasCameraPermission === false) {
    return <CameraPermissionScreen onPermissionGranted={() => setHasCameraPermission(true)} />;
  }

  return (
    <View style={styles.container}>

      <View style={styles.topOverlay} pointerEvents="box-none">
        {isUnityReady && !showTutorialPrompt && (
          <TouchableOpacity
            style={{ position: 'absolute', left: 20, zIndex: 100 }}
            onPress={() => {
              if (isTutorialActive) {
                setIsTutorialActive(false);
                finishTutorial();
              }
              router.push('/notebook' as any);
            }}
          >
            <GlassPanel style={{ padding: 12, borderRadius: 25, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="book" size={20} color={Theme.colors.primary} />
              <Text style={{ color: 'white', fontFamily: Theme.fonts.title }}>Notes</Text>
            </GlassPanel>
          </TouchableOpacity>
        )}
      </View>

      {isFocused && isModelPlaced && (
        <>
          <SplitButton isActive={isSplitView} onToggle={handleToggleSplit} />
          <MoveButton isActive={isMoveMode} onToggle={handleToggleMove} />
          <LayerMenu
            isOpen={isDropdownOpen}
            setIsOpen={setIsDropdownOpen}
            onSelectLayer={handleLayerChange}
            onToggleSkeleton={handleToggleSkeleton}
          />

          {isMoveMode && (
            <View style={{ position: 'absolute', top: 258, right: 20, zIndex: 10 }} pointerEvents="box-none">
              <GlassPanel style={{ borderRadius: 25 }}>
                <TouchableOpacity
                  style={{ width: 50, height: 50, justifyContent: 'center', alignItems: 'center' }}
                  onPress={handleRemoveModel}
                >
                  <Ionicons name="trash" size={24} color="#ff4444" />
                </TouchableOpacity>
              </GlassPanel>
            </View>
          )}
        </>
      )}

      {isFocused && isUnityReady && !isModelPlaced && !isTutorialActive && (
        <ScanningOverlay
          isPlaneDetected={isPlaneDetected}
          isPromptMode={showTutorialPrompt}
          onStartTutorial={() => {
            setShowTutorialPrompt(false);
            setIsTutorialActive(true);
          }}
          onSkipTutorial={() => {
            setShowTutorialPrompt(false);
            finishTutorial();
          }}
        />
      )}

      {isFocused && isTutorialActive && (
        <TutorialOverlay
          isModelPlaced={isModelPlaced}
          isPlaneDetected={isPlaneDetected}
          isBottomSheetOpen={isBottomSheetOpen}
          isMoveMode={isMoveMode}
          isSplitView={isSplitView}
          isLayerMenuOpen={isDropdownOpen}
          onFinish={() => {
            setIsTutorialActive(false);
            finishTutorial();
          }}
        />
      )}

      <View style={styles.unityWrapper} onStartShouldSetResponder={() => true} pointerEvents="box-none">
        <UnityView
          ref={unityRef}
          style={styles.unity}
          pointerEvents="auto"
          androidKeepPlayerMounted={true}
          onUnityMessage={(result: NativeSyntheticEvent<{ message: string }>) => {
            const message = result.nativeEvent.message;
            if (message === 'EVENT:PLANE_DETECTED') {
              console.log('RN: PLANE DETECTED');
              setIsPlaneDetected(true);
            } else if (message === 'EVENT:MODEL_SPAWNED') {
              console.log('RN: MODEL SPAWNED');
              setIsModelPlaced(true);
            } else if (message.startsWith('EVENT:PART_SELECTED:')) {
              console.log('RN: PART SELECTED:', message);
              if (isMoveModeRef.current) return;

              const part = message.split(':')[2];
              setSelectedPart(part);
              setIsBottomSheetOpen(true);
            } else {
              console.log('RN: Unknown message from Unity:', message);
            }
          }}
        />
      </View>

      <BottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        partName={selectedPart}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  topOverlay: { position: 'absolute', top: 60, width: '100%', alignItems: 'center', zIndex: 10 },
  unityWrapper: { flex: 1, position: 'absolute', width: '100%', height: '100%', zIndex: 1 },
  unity: { flex: 1, width: '100%', height: '100%' }
});