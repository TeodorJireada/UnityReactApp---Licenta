import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, KeyboardAvoidingView, PanResponder, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import anatomyData from '../data/anatomy-descriptions.json';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';
import { formatPartName, getCleanPartName } from '../utils/stringUtils';
import { AnatomyInfo } from './AnatomyInfo';
import { NewNoteInput, NewNoteInputRef } from './NewNoteInput';
import { NoteList } from './NoteList';

const MINIMIZED_HEIGHT = 120;

interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    partName: string;
}

export function BottomSheet({ isOpen, onClose, partName }: BottomSheetProps) {
    const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = useWindowDimensions();
    const EXPANDED_HEIGHT = SCREEN_HEIGHT * 0.8;
    const HIDDEN_Y = SCREEN_HEIGHT + 200;

    const translateY = useRef(new Animated.Value(HIDDEN_Y)).current;
    const currentY = useRef(HIDDEN_Y);
    const newNoteInputRef = useRef<NewNoteInputRef>(null);

    const [titleWidth, setTitleWidth] = useState(150);
    const [isScrollEnabled, setIsScrollEnabled] = useState(false);

    const cleanName = getCleanPartName(partName);
    const descriptionInfo = (anatomyData as any)[cleanName];

    useEffect(() => {
        const listenerId = translateY.addListener(({ value }) => {
            currentY.current = value;
        });

        // Clear input when switching organs
        newNoteInputRef.current?.clear();

        if (isOpen) {
            setIsScrollEnabled(false);
            Animated.timing(translateY, {
                toValue: SCREEN_HEIGHT - MINIMIZED_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }).start();
        } else {
            newNoteInputRef.current?.saveAndClear();
            Keyboard.dismiss();

            Animated.timing(translateY, {
                toValue: HIDDEN_Y,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }

        return () => {
            translateY.removeListener(listenerId);
        };
    }, [isOpen, partName]);

    const panState = useRef({ startDy: 0, startY: 0 }).current;

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponderCapture: (_, gestureState) => {
                if (Math.abs(gestureState.dx) > Math.abs(gestureState.dy)) return false;
                if (currentY.current < 50) {
                    return gestureState.y0 < 100 && Math.abs(gestureState.dy) > 2;
                }
                return Math.abs(gestureState.dy) > 2;
            },
            onMoveShouldSetPanResponder: (_, gestureState) => {
                if (Math.abs(gestureState.dx) > Math.abs(gestureState.dy)) return false;
                if (currentY.current < 50) {
                    return gestureState.y0 < 100 && Math.abs(gestureState.dy) > 2;
                }
                return Math.abs(gestureState.dy) > 2;
            },
            onPanResponderGrant: (_, gestureState) => {
                panState.startY = currentY.current;
                translateY.extractOffset();
                panState.startDy = gestureState.dy;
            },
            onPanResponderMove: (_, gestureState) => {
                let newY = gestureState.dy - panState.startDy;
                if (newY < 0) {
                    newY = newY * 0.15;
                }
                translateY.setValue(newY);
            },
            onPanResponderTerminate: (_, gestureState) => {
                translateY.flattenOffset();
                const minimizedY = SCREEN_HEIGHT - MINIMIZED_HEIGHT;
                const expandedY = SCREEN_HEIGHT - EXPANDED_HEIGHT;
                const fullscreenY = 0;

                const startedFullscreen = panState.startY < expandedY / 2;
                const startedExpanded = panState.startY >= expandedY / 2 && panState.startY < (minimizedY + expandedY) / 2;

                const timingConfig = { useNativeDriver: true, duration: 200 };

                if (startedFullscreen) {
                    Animated.timing(translateY, { ...timingConfig, toValue: fullscreenY }).start(() => setIsScrollEnabled(true));
                } else if (startedExpanded) {
                    Animated.timing(translateY, { ...timingConfig, toValue: expandedY }).start();
                } else {
                    Animated.timing(translateY, { ...timingConfig, toValue: minimizedY }).start();
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                translateY.flattenOffset();

                const minimizedY = SCREEN_HEIGHT - MINIMIZED_HEIGHT;
                const expandedY = SCREEN_HEIGHT - EXPANDED_HEIGHT;
                const fullscreenY = 0;

                const timingConfig = {
                    useNativeDriver: true,
                    duration: 200,
                };

                const startedFullscreen = panState.startY < expandedY / 2;
                const startedExpanded = panState.startY >= expandedY / 2 && panState.startY < (minimizedY + expandedY) / 2;

                const isTap = Math.abs(gestureState.dy) < 5 && Math.abs(gestureState.dx) < 5;
                if (isTap) {
                    if (startedExpanded) {
                        Animated.timing(translateY, { ...timingConfig, toValue: fullscreenY }).start(() => setIsScrollEnabled(true));
                    } else if (!startedFullscreen) {
                        Animated.timing(translateY, { ...timingConfig, toValue: expandedY }).start(() => setIsScrollEnabled(false));
                    }
                    return;
                }

                const swipedDown = gestureState.dy > 30 || gestureState.vy > 0.3;
                const swipedUp = gestureState.dy < -30 || gestureState.vy < -0.3;

                if (startedFullscreen) {
                    if (swipedDown) {
                        setIsScrollEnabled(false);
                        Animated.timing(translateY, { ...timingConfig, toValue: expandedY }).start();
                    } else {
                        Animated.timing(translateY, { ...timingConfig, toValue: fullscreenY }).start(() => setIsScrollEnabled(true));
                    }
                } else if (startedExpanded) {
                    if (swipedUp) {
                        Animated.timing(translateY, { ...timingConfig, toValue: fullscreenY }).start(() => setIsScrollEnabled(true));
                    } else if (swipedDown) {
                        setIsScrollEnabled(false);
                        Animated.timing(translateY, { ...timingConfig, toValue: minimizedY }).start();
                    } else {
                        setIsScrollEnabled(false);
                        Animated.timing(translateY, { ...timingConfig, toValue: expandedY }).start();
                    }
                } else {
                    setIsScrollEnabled(false);
                    if (swipedDown) {
                        onClose();
                    } else if (swipedUp) {
                        Animated.timing(translateY, { ...timingConfig, toValue: expandedY }).start();
                    } else {
                        Animated.timing(translateY, { ...timingConfig, toValue: minimizedY }).start();
                    }
                }
            },
        })
    ).current;

    const fullscreenOverlayOpacity = translateY.interpolate({
        inputRange: [0, SCREEN_HEIGHT - EXPANDED_HEIGHT],
        outputRange: [1, 0],
        extrapolate: 'clamp'
    });

    const insets = useSafeAreaInsets();

    const notchShiftY = translateY.interpolate({
        inputRange: [0, SCREEN_HEIGHT - EXPANDED_HEIGHT],
        outputRange: [insets.top + 10, 0],
        extrapolate: 'clamp'
    });

    const minimizedY = SCREEN_HEIGHT - MINIMIZED_HEIGHT;
    const expandedY = SCREEN_HEIGHT - EXPANDED_HEIGHT;

    const contentTranslateY = translateY.interpolate({
        inputRange: [expandedY, minimizedY],
        outputRange: [0, 300],
        extrapolate: 'clamp'
    });

    const titleTranslateX = translateY.interpolate({
        inputRange: [expandedY, minimizedY],
        outputRange: [20 + (titleWidth / 2) - (SCREEN_WIDTH / 2), 0],
        extrapolate: 'clamp'
    });

    const titleScale = translateY.interpolate({
        inputRange: [expandedY, minimizedY],
        outputRange: [1, 0.8],
        extrapolate: 'clamp'
    });

    const titleExpandedOpacity = translateY.interpolate({
        inputRange: [expandedY, minimizedY - 30],
        outputRange: [1, 0],
        extrapolate: 'clamp'
    });

    const headerBackgroundOpacity = translateY.interpolate({
        inputRange: [0, expandedY],
        outputRange: [1, 0],
        extrapolate: 'clamp'
    });

    const titleMinimizedOpacity = translateY.interpolate({
        inputRange: [expandedY, minimizedY - 30],
        outputRange: [0, 1],
        extrapolate: 'clamp'
    });

    const cornerRadius = translateY.interpolate({
        inputRange: [0, expandedY],
        outputRange: [0, 24],
        extrapolate: 'clamp'
    });

    return (
        <Animated.View
            style={[styles.container, { height: SCREEN_HEIGHT + 200, transform: [{ translateY }] }]}
            {...panResponder.panHandlers}
        >
            <View style={styles.flexContainer}>
                <GlassPanel
                    style={[styles.panel, {
                        height: SCREEN_HEIGHT + 200,
                        borderWidth: 0,
                        width: SCREEN_WIDTH + 4,
                        left: -2,
                        borderTopLeftRadius: cornerRadius,
                        borderTopRightRadius: cornerRadius
                    }]}
                    pointerEvents="auto"
                >
                    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: Theme.colors.background, opacity: fullscreenOverlayOpacity }]} pointerEvents="none" />

                    <Animated.View style={{ position: 'absolute', top: 32 + useSafeAreaInsets().top, right: 28, opacity: fullscreenOverlayOpacity, zIndex: 300 }} pointerEvents="box-none">
                        <GlassPanel style={{ borderRadius: 25 }}>
                            <TouchableOpacity
                                style={{ width: 50, height: 50, justifyContent: 'center', alignItems: 'center' }}
                                onPress={() => {
                                    if (currentY.current < 50) {
                                        setIsScrollEnabled(false);
                                        Animated.timing(translateY, {
                                            toValue: minimizedY,
                                            duration: 250,
                                            useNativeDriver: true
                                        }).start();
                                    }
                                }}
                            >
                                <Ionicons name="chevron-down" size={24} color={Theme.text.color} style={{ marginTop: 3 }} />
                            </TouchableOpacity>
                        </GlassPanel>
                    </Animated.View>

                    <Animated.View style={{ flex: 1, transform: [{ translateY: notchShiftY }] }}>
                        <Animated.View style={{ zIndex: 100 }}>
                            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: Theme.colors.background, opacity: headerBackgroundOpacity }]} pointerEvents="none" />
                            <View style={styles.dragHeader}>
                                <View style={styles.dragHandle} />
                                <View style={styles.headerRow}>
                                    <Animated.View style={{
                                        width: '100%',
                                        alignItems: 'center',
                                        transform: [{ translateX: titleTranslateX }, { scale: titleScale }],
                                    }}>
                                        <Animated.Text
                                            style={[styles.titleLeft, { opacity: titleMinimizedOpacity, maxWidth: SCREEN_WIDTH - 100 }]}
                                            numberOfLines={1}
                                            onLayout={(e) => setTitleWidth(e.nativeEvent.layout.width)}
                                        >
                                            {formatPartName(partName) || 'Select a Part'}
                                        </Animated.Text>
                                        <Animated.Text
                                            style={[styles.titleLeft, { position: 'absolute', opacity: titleExpandedOpacity, maxWidth: SCREEN_WIDTH - 100 }]}
                                            numberOfLines={2}
                                        >
                                            {formatPartName(partName) || 'Select a Part'}
                                        </Animated.Text>
                                    </Animated.View>
                                </View>
                            </View>
                        </Animated.View>

                        <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
                            <Animated.ScrollView
                                style={{ flex: 1 }}
                                scrollEnabled={isScrollEnabled}
                                bounces={false}
                                overScrollMode="never"
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                scrollEventThrottle={16}
                            >
                                <Animated.View style={[styles.content, { transform: [{ translateY: contentTranslateY }] }]}>
                                    <AnatomyInfo descriptionInfo={descriptionInfo} />
                                    <NewNoteInput ref={newNoteInputRef} partName={partName} />
                                    <NoteList partName={partName} />
                                </Animated.View>
                            </Animated.ScrollView>
                        </KeyboardAvoidingView>
                    </Animated.View>
                </GlassPanel>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: -200,
        left: 0,
        right: 0,
        zIndex: 100,
        elevation: 100,
    },
    flexContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    panel: {
        paddingBottom: 200,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: Theme.spacing.md,
    },
    dragHeader: {
        paddingTop: Theme.spacing.sm,
        paddingBottom: Theme.spacing.md,
        alignItems: 'center',
        width: '100%',
        backgroundColor: 'transparent',
    },
    dragHandle: {
        width: 40,
        height: 5,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 3,
        marginBottom: 15,
    },
    headerRow: {
        flexDirection: 'row',
        width: '100%',
        height: 65,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    titleLeft: {
        color: Theme.text.color,
        fontSize: 24,
        fontFamily: Theme.fonts.title,
        textTransform: 'capitalize',
    },
    content: {
        paddingHorizontal: 22,
        paddingBottom: 300,
        backgroundColor: 'transparent',
    }
});
