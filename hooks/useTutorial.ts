import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useTutorial() {
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState<boolean | null>(null);
  const [isTutorialActive, setIsTutorialActive] = useState(false);
  const [showTutorialPrompt, setShowTutorialPrompt] = useState(false);

  useEffect(() => {
    const checkTutorial = async () => {
      try {
        const value = await AsyncStorage.getItem('hasCompletedTutorial');
        if (value === 'true') {
          setHasCompletedTutorial(true);
        } else {
          setHasCompletedTutorial(false);
          setShowTutorialPrompt(true);
        }
      } catch (e) {
        setHasCompletedTutorial(false);
        setShowTutorialPrompt(true);
      }
    };
    checkTutorial();
  }, []);

  const finishTutorial = async () => {
    try {
      await AsyncStorage.setItem('hasCompletedTutorial', 'true');
      setHasCompletedTutorial(true);
      setIsTutorialActive(false);
    } catch (e) {
      console.error(e);
    }
  };

  const debugResetTutorial = async (onReset?: () => void) => {
    try {
      await AsyncStorage.setItem('hasCompletedTutorial', 'false');
      setHasCompletedTutorial(false);
      if (onReset) onReset();
    } catch (e) {
      console.error(e);
    }
  };

  return {
    hasCompletedTutorial,
    isTutorialActive,
    setIsTutorialActive,
    showTutorialPrompt,
    setShowTutorialPrompt,
    finishTutorial,
    debugResetTutorial
  };
}
