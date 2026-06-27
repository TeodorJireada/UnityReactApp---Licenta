import { Ionicons } from '@expo/vector-icons';
import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';

interface SplitButtonProps {
    isActive: boolean;
    onToggle: () => void;
}

export function SplitButton({ isActive, onToggle }: SplitButtonProps) {
    const scale = useRef(new Animated.Value(1)).current;

    const animatePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.85,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    const animatePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 20,
            bounciness: 15,
        }).start();
        onToggle();
    };

    return (
        <View style={styles.container} pointerEvents="box-none">
            <Animated.View style={{ transform: [{ scale }] }}>
                <GlassPanel style={styles.roundButtonPanel}>
                    <Pressable
                        style={styles.roundButton}
                        onPressIn={animatePressIn}
                        onPressOut={animatePressOut}
                    >
                        <Ionicons name="contrast" size={24} color={isActive ? '#00ff00' : Theme.text.color} />
                    </Pressable>
                </GlassPanel>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { position: 'absolute', top: 192, right: 20, zIndex: 10 },
    roundButtonPanel: { borderRadius: 25 },
    roundButton: { width: 50, height: 50, justifyContent: 'center', alignItems: 'center' }
});