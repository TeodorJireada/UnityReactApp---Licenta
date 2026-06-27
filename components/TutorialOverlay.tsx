import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Theme } from '../themes/theme';

interface TutorialOverlayProps {
    isModelPlaced: boolean;
    isPlaneDetected: boolean;
    isBottomSheetOpen: boolean;
    isMoveMode?: boolean;
    isSplitView?: boolean;
    isLayerMenuOpen?: boolean;
    onFinish: () => void;
}

const Spotlight = ({ top, right, bottom, left, width, height, borderRadius = 0 }: any) => {
    const borderWidth = 2000;
    return (
        <View
            style={{
                position: 'absolute',
                top: top !== undefined ? top - borderWidth : undefined,
                left: left !== undefined ? left - borderWidth : undefined,
                right: right !== undefined ? right - borderWidth : undefined,
                bottom: bottom !== undefined ? bottom - borderWidth : undefined,
                width: width + borderWidth * 2,
                height: height + borderWidth * 2,
                borderWidth,
                borderColor: 'rgba(10, 15, 25, 0.85)',
                borderRadius: borderRadius + borderWidth,
            }}
            pointerEvents="none"
        />
    );
};

export function TutorialOverlay({ isModelPlaced, isPlaneDetected, isBottomSheetOpen, isMoveMode, isSplitView, isLayerMenuOpen, onFinish }: TutorialOverlayProps) {
    const [step, setStep] = useState(1);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    // Fade in animation when step changes
    useEffect(() => {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    }, [step, fadeAnim]);

    // Auto-advance logic
    useEffect(() => {
        if (step === 1 && isModelPlaced) {
            setStep(2);
        }
        if (step === 2 && (isMoveMode || isSplitView || isLayerMenuOpen)) {
            setStep(3);
        }
        if (step === 3 && isBottomSheetOpen) {
            setStep(4);
        }
        if (step === 4 && !isBottomSheetOpen) {
            setStep(5);
        }
    }, [isModelPlaced, isMoveMode, isSplitView, isLayerMenuOpen, isBottomSheetOpen, step]);

    const handleNext = () => setStep(step + 1);

    const renderTooltipContent = () => {
        switch (step) {
            case 2:
                return (
                    <>
                        <Spotlight top={50} right={14} width={65} height={202} borderRadius={31} />
                        <View style={[styles.tooltipBox, { top: 120, right: 90, width: 250 }]}>
                            <Text style={styles.tooltipTitle}>Explore the Model</Text>
                            <Text style={styles.tooltipText}>
                                Use these buttons to switch anatomy layers, split the model in half, or move it around the room.
                            </Text>
                        </View>
                    </>
                );
            case 3:
                return (
                    <>
                        {/* No spotlight so they can see the whole model to tap it */}
                        <View style={[styles.tooltipBox, { bottom: 150, alignSelf: 'center', width: 300 }]}>
                            <Text style={styles.tooltipTitle}>Interactive Anatomy</Text>
                            <Text style={styles.tooltipText}>
                                Tap on any bone, muscle, or organ on the 3D model to reveal its details.
                            </Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                                <Text style={[styles.tooltipText, { color: Theme.colors.primary, fontSize: 13, flex: 1 }]}>
                                    (Go ahead, tap the model!)
                                </Text>
                            </View>
                        </View>
                    </>
                );
            case 4:
                return (
                    <>
                        {/* Spotlight the bottom sheet (which pops up from the bottom) */}
                        <Spotlight bottom={0} left={0} width={400} height={300} borderRadius={24} />
                        <View style={[styles.tooltipBox, { bottom: 330, alignSelf: 'center', width: 300 }]}>
                            <Text style={styles.tooltipTitle}>Take Notes</Text>
                            <Text style={styles.tooltipText}>
                                Read the description and save your own study notes. Swipe the panel down when you're done.
                            </Text>
                        </View>
                    </>
                );
            case 5:
                return (
                    <>
                        <Spotlight top={53} left={12} width={110} height={60} borderRadius={30} />
                        <View style={[styles.tooltipBox, { top: 120, left: 20, width: 280 }]}>
                            <Text style={styles.tooltipTitle}>Your Notebook</Text>
                            <Text style={styles.tooltipText}>
                                Access all your saved notes and flashcards anytime from this menu.
                            </Text>
                            <TouchableOpacity onPress={onFinish} style={[styles.nextButton, { backgroundColor: Theme.colors.primary }]}>
                                <Text style={[styles.nextButtonText, { color: Theme.colors.background }]}>Finish Tutorial</Text>
                                <Ionicons name="checkmark" size={16} color={Theme.colors.background} />
                            </TouchableOpacity>
                        </View>
                    </>
                );
            default:
                return null;
        }
    };

    if (step === 1) {
        return (
            <View style={styles.container} pointerEvents="none">
                <View style={[styles.tooltipBox, { top: 150, alignSelf: 'center', alignItems: 'center' }]}>
                    <Ionicons name="school" size={40} color={Theme.colors.primary} />
                    <Text style={[styles.tooltipTitle, { marginTop: 10 }]}>Welcome to AR Anatomy</Text>
                    <Text style={[styles.tooltipText, { textAlign: 'center' }]}>
                        Let's get started by placing your first model.
                    </Text>
                    <Text style={[styles.tooltipText, { textAlign: 'center', marginTop: 10, color: Theme.colors.primary }]}>
                        {isPlaneDetected ? "Grid found! Tap it to place the model." : "Scan the floor by moving your device slowly."}
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: fadeAnim }]} pointerEvents="box-none">
                {renderTooltipContent()}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 100, // Very high to sit on top of everything
    },
    tooltipBox: {
        position: 'absolute',
        padding: 20,
        alignItems: 'center',
    },
    tooltipTitle: {
        color: Theme.text.color,
        fontFamily: Theme.fonts.title,
        fontSize: 22,
        marginBottom: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.8)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    tooltipText: {
        color: 'rgba(255,255,255,0.95)',
        fontFamily: Theme.fonts.content,
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.8)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 16,
        gap: 6,
    },
    nextButtonText: {
        color: Theme.text.color,
        fontFamily: Theme.fonts.title,
        fontSize: 14,
    }
});
