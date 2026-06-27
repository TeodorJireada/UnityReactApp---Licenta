import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Keyboard, Linking, PanResponder, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotes } from '../context/NotesContext';
import anatomyData from '../data/anatomy-descriptions.json';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';
import { formatPartName, getCleanPartName } from '../utils/stringUtils';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const MINIMIZED_HEIGHT = 120;
const EXPANDED_HEIGHT = SCREEN_HEIGHT * 0.8;
const HIDDEN_Y = SCREEN_HEIGHT + 200;

interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    partName: string;
}

interface NoteCard {
    id: string;
    text: string;
    timestamp: number;
}

export function BottomSheet({ isOpen, onClose, partName }: BottomSheetProps) {
    const translateY = useRef(new Animated.Value(HIDDEN_Y)).current;
    const currentY = useRef(HIDDEN_Y);
    const scrollY = useRef(0);
    const animatedScrollY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const id = animatedScrollY.addListener(({ value }) => {
            scrollY.current = value;
        });
        return () => animatedScrollY.removeListener(id);
    }, [animatedScrollY]);

    const [note, setNote] = useState('');
    const noteRef = useRef(note);
    useEffect(() => { noteRef.current = note; }, [note]);
    const { notes, addNote } = useNotes();
    const [titleWidth, setTitleWidth] = useState(150);
    const [isScrollEnabled, setIsScrollEnabled] = useState(false);

    const cleanName = getCleanPartName(partName);
    const descriptionInfo = (anatomyData as any)[cleanName];

    useEffect(() => {
        const listenerId = translateY.addListener(({ value }) => {
            currentY.current = value;
        });

        setNote('');

        if (isOpen) {
            setIsScrollEnabled(false);
            Animated.timing(translateY, {
                toValue: SCREEN_HEIGHT - MINIMIZED_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }).start();
        } else {
            const currentNote = noteRef.current;
            if (currentNote.trim().length > 0) {
                addNote(partName, currentNote.trim());
            }
            Keyboard.dismiss();
            setNote('');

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

    const handleSaveNote = () => {
        if (note.trim().length > 0) {
            addNote(partName, note.trim());
            setNote('');
        }
    };
    const panState = useRef({ startDy: 0, startY: 0 }).current;

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponderCapture: (_, gestureState) => {
                if (Math.abs(gestureState.dx) > Math.abs(gestureState.dy)) {
                    return false;
                }

                const isFullscreen = currentY.current <= 50;

                if (isFullscreen) {
                    if (gestureState.y0 < 150 && Math.abs(gestureState.dy) > 2) {
                        return true;
                    }
                    return false;
                }

                if (Math.abs(gestureState.dy) > 2) {
                    return true;
                }
                return false;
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
    const SCREEN_WIDTH = Dimensions.get('window').width;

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

    return (
        <Animated.View
            style={[styles.container, { transform: [{ translateY }] }]}
            {...panResponder.panHandlers}
        >
            <View style={styles.flexContainer}>
                <GlassPanel
                    style={[styles.panel, {
                        borderWidth: 0,
                        width: SCREEN_WIDTH + 4,
                        left: -2
                    }]}
                    pointerEvents="auto"
                >
                    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#111', opacity: fullscreenOverlayOpacity }]} pointerEvents="none" />

                    <Animated.View style={{ position: 'absolute', top: 10 + (useSafeAreaInsets().top), right: 20, opacity: fullscreenOverlayOpacity, zIndex: 300 }} pointerEvents="box-none">
                        <TouchableOpacity
                            onPress={() => {
                                if (currentY.current < 50) {
                                    onClose();
                                }
                            }}
                        >
                            <Ionicons name="close-circle" size={32} color="rgba(255,255,255,0.8)" />
                        </TouchableOpacity>
                    </Animated.View>

                    <Animated.View style={{ flex: 1, transform: [{ translateY: notchShiftY }] }}>

                        <Animated.View style={{ zIndex: 100 }}>
                            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(17, 17, 17, 0.98)', opacity: headerBackgroundOpacity }]} pointerEvents="none" />
                            <View style={styles.dragHeader}>
                                <View style={styles.dragHandle} />
                                <View style={styles.headerRow}>
                                    <Animated.View style={{
                                        width: '100%',
                                        alignItems: 'center',
                                        transform: [{ translateX: titleTranslateX }, { scale: titleScale }],
                                    }}>
                                        <Animated.Text
                                            style={[styles.titleLeft, { opacity: titleMinimizedOpacity, maxWidth: SCREEN_WIDTH - 40 }]}
                                            numberOfLines={1}
                                            onLayout={(e) => setTitleWidth(e.nativeEvent.layout.width)}
                                        >
                                            {formatPartName(partName) || 'Select a Part'}
                                        </Animated.Text>
                                        <Animated.Text
                                            style={[styles.titleLeft, { position: 'absolute', opacity: titleExpandedOpacity, maxWidth: SCREEN_WIDTH - 40 }]}
                                        >
                                            {formatPartName(partName) || 'Select a Part'}
                                        </Animated.Text>
                                    </Animated.View>
                                </View>
                            </View>
                        </Animated.View>

                        <Animated.ScrollView
                            style={{ flex: 1 }}
                            scrollEnabled={isScrollEnabled}
                            bounces={false}
                            overScrollMode="never"
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            onScroll={Animated.event(
                                [{ nativeEvent: { contentOffset: { y: animatedScrollY } } }],
                                { useNativeDriver: true }
                            )}
                            scrollEventThrottle={16}
                        >
                            <Animated.View style={[styles.content, { transform: [{ translateY: contentTranslateY }] }]}>

                                {descriptionInfo && (
                                    <View style={{ marginBottom: Theme.spacing.lg }}>
                                        <Text style={styles.sectionTitle}>Information</Text>
                                        <Text style={[styles.cardText, { marginBottom: 10, color: 'rgba(255,255,255,0.9)' }]}>{descriptionInfo.description}</Text>
                                        <TouchableOpacity
                                            style={styles.moreButton}
                                            onPress={() => Linking.openURL(descriptionInfo.url)}
                                        >
                                            <Text style={styles.moreButtonText}>Read More on Wikipedia</Text>
                                            <Ionicons name="open-outline" size={16} color={Theme.colors.primary} style={{ marginLeft: 6 }} />
                                        </TouchableOpacity>
                                    </View>
                                )}

                                <Text style={styles.sectionTitle}>New Note</Text>

                                <View
                                    style={styles.inputWrapper}
                                    onStartShouldSetResponderCapture={() => false}
                                >
                                    <TextInput
                                        style={[styles.textInput, { maxHeight: 120 }]}
                                        multiline
                                        placeholder="Add your study notes here..."
                                        placeholderTextColor="rgba(255,255,255,0.4)"
                                        value={note}
                                        onChangeText={setNote}
                                    />
                                    {note.trim().length > 0 && (
                                        <TouchableOpacity style={styles.saveButtonContainer} onPress={handleSaveNote}>
                                            <LinearGradient
                                                colors={[Theme.colors.primary, Theme.colors.primaryContainer]}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 1 }}
                                                style={styles.saveButton}
                                            >
                                                <Ionicons name="add-circle" size={20} color={Theme.colors.background} />
                                                <Text style={styles.saveButtonText}>Save Card</Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <Text style={[styles.sectionTitle, { marginTop: Theme.spacing.lg }]}>Saved Cards</Text>

                                {notes.filter(n => n.partName === partName).map((card) => (
                                    <View key={card.id} style={styles.noteCard}>
                                        <Text style={styles.cardText}>{card.text}</Text>
                                        <Text style={styles.cardDate}>
                                            {new Date(card.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                ))}
                            </Animated.View>
                        </Animated.ScrollView>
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
        height: SCREEN_HEIGHT + 200,
        zIndex: 100,
        elevation: 100,
    },
    flexContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    panel: {
        height: SCREEN_HEIGHT + 200,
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
    titleCenter: {
        position: 'absolute',
        width: '100%',
        textAlign: 'center',
        color: Theme.text.color,
        fontSize: 18,
        fontFamily: Theme.fonts.title,
        textTransform: 'capitalize',
    },
    content: {
        paddingHorizontal: 22,
        paddingBottom: 20,
        flex: 1,
        backgroundColor: 'transparent',
    },
    noteCard: {
        backgroundColor: Theme.colors.surfaceVariant,
        borderRadius: Theme.radii.md,
        padding: Theme.spacing.md,
        marginBottom: Theme.spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    cardText: {
        color: Theme.text.color,
        fontSize: 16,
        lineHeight: 24,
        fontFamily: Theme.fonts.content,
    },
    cardDate: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
        marginTop: 10,
        textAlign: 'right',
        fontFamily: Theme.fonts.content,
    },
    sectionTitle: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Theme.spacing.sm,
        fontFamily: Theme.fonts.title,
    },
    saveButtonContainer: {
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
        borderRadius: Theme.radii.full,
        alignSelf: 'flex-end',
        marginTop: 10,
        marginRight: 10,
        marginBottom: 10,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: Theme.radii.full,
    },
    saveButtonText: {
        color: Theme.colors.background,
        marginLeft: 6,
        fontFamily: Theme.fonts.title,
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.15)',
        borderTopLeftRadius: Theme.radii.md,
        borderTopRightRadius: Theme.radii.md,
    },
    textInput: {
        flex: 1,
        color: Theme.text.color,
        padding: Theme.spacing.md,
        fontSize: 16,
        textAlignVertical: 'top',
        minHeight: 150,
        fontFamily: Theme.fonts.content,
    },
    moreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
    },
    moreButtonText: {
        color: Theme.colors.primary,
        fontSize: 14,
        fontFamily: Theme.fonts.title,
    }
});
