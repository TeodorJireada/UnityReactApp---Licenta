import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleProp, StyleSheet, ViewStyle, ViewProps, Animated } from 'react-native';
import { Theme } from './theme';

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

interface GlassPanelProps extends ViewProps {
    children: React.ReactNode;
    style?: any; // Accept animated styles
}

export function GlassPanel({ children, style, ...rest }: GlassPanelProps) {
    return (
        <AnimatedBlurView
            intensity={Theme.glass.intensity}
            tint={Theme.glass.tint}
            style={[styles.container, style]}
            {...rest}
        >
            {children}
        </AnimatedBlurView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Theme.glass.backgroundColor,
        borderColor: Theme.glass.borderColor,
        borderWidth: Theme.glass.borderWidth,
        borderRadius: Theme.glass.borderRadius,
        overflow: 'hidden', // Crucial to keep the blur inside the borders
    }
});