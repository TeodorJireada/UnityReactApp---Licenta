import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Theme } from '../themes/theme';
import { Ionicons } from '@expo/vector-icons';

interface ScanningOverlayProps {
    isPlaneDetected?: boolean;
    isPromptMode?: boolean;
    onStartTutorial?: () => void;
    onSkipTutorial?: () => void;
}

export function ScanningOverlay({ 
    isPlaneDetected = false, 
    isPromptMode = false,
    onStartTutorial,
    onSkipTutorial
}: ScanningOverlayProps) {
    const [showHint, setShowHint] = useState(false);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const promptFadeAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isPromptMode) {
            Animated.timing(promptFadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }).start();
        }
    }, [isPromptMode, promptFadeAnim]);

    useEffect(() => {
        if (isPlaneDetected || isPromptMode) {
            setShowHint(false);
            return;
        }

        const timer = setTimeout(() => {
            if (!isPlaneDetected) {
                setShowHint(true);
                Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }).start();
            }
        }, 5000); // 5 seconds before showing the hint

        return () => clearTimeout(timer);
    }, [fadeAnim, isPlaneDetected, isPromptMode]);

    if (isPromptMode) {
        return (
            <Animated.View style={[styles.container, { opacity: promptFadeAnim, justifyContent: 'center', paddingTop: 0, paddingBottom: 0, backgroundColor: 'rgba(11, 14, 21, 0.8)' }]} pointerEvents="auto">
                <Text style={styles.title}>Welcome!</Text>
                <Text style={styles.subtitle}>Ready for a quick tour?</Text>
                
                <View style={{ flexDirection: 'column', gap: 16, marginTop: 40, alignItems: 'center' }}>
                    {onStartTutorial && (
                        <TouchableOpacity onPress={onStartTutorial} style={[styles.tourButton, { position: 'relative', bottom: 0, flex: undefined, width: 220 }]}>
                            <Ionicons name="compass-outline" size={20} color={Theme.colors.background} />
                            <Text style={styles.tourText}>Take a Tour</Text>
                        </TouchableOpacity>
                    )}

                    {onSkipTutorial && (
                        <TouchableOpacity onPress={onSkipTutorial} style={[styles.skipButton, { flex: undefined, width: 220 }]}>
                            <Text style={styles.skipText}>Skip</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </Animated.View>
        );
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            {/* Top scanning text */}
            <View style={styles.textContainer}>
                <Ionicons name={isPlaneDetected ? "checkmark-circle" : "scan-outline"} size={40} color={Theme.colors.primary} />
                <Text style={styles.title}>{isPlaneDetected ? "Grid Detected" : "Scan the floor"}</Text>
                <Text style={styles.subtitle}>
                    {isPlaneDetected ? "Floor mapped successfully." : "Slowly move your device to map the room."}
                </Text>
                
                {showHint && (
                    <Animated.View style={[{ opacity: fadeAnim }]}>
                        <Text style={styles.hintText}>
                            Having trouble? Try moving your phone side-to-side or up and down, and aim at a well-lit textured surface.
                        </Text>
                    </Animated.View>
                )}
            </View>

            {/* Tap prompt */}
            <View style={styles.bottomContainer}>
                <Text style={styles.bottomText}>
                    {isPlaneDetected ? "Tap anywhere on the grid to place the model." : "Tap the floor to place the anatomy model."}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 5,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 140,
        paddingBottom: 100,
    },
    textContainer: {
        alignItems: 'center',
        padding: 24,
        marginHorizontal: 20,
    },
    title: {
        color: Theme.text.color,
        fontFamily: Theme.fonts.title,
        fontSize: 24,
        marginTop: 12,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    subtitle: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: Theme.fonts.content,
        fontSize: 16,
        marginTop: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    hintContainer: {
        marginTop: 20,
        padding: 12,
    },
    hintText: {
        color: '#ffcccc',
        fontFamily: Theme.fonts.content,
        fontSize: 14,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    bottomText: {
        color: Theme.colors.primary,
        fontFamily: Theme.fonts.title,
        fontSize: 16,
        textShadowColor: 'rgba(0, 0, 0, 0.8)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    skipButton: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: 12,
        borderRadius: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    skipText: {
        color: Theme.text.color,
        fontFamily: Theme.fonts.title,
        fontSize: 16,
    },
    tourButton: {
        flex: 1,
        position: 'absolute',
        bottom: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 30,
        gap: 8,
    },
    tourText: {
        color: Theme.colors.background,
        fontFamily: Theme.fonts.title,
        fontSize: 16,
    }
});
