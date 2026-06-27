import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';

interface LayerMenuProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    onSelectLayer: (index: number) => void;
    onToggleSkeleton?: (visible: boolean) => void;
}

const layers = [
    { id: 0, name: 'Bones' },
    { id: 1, name: 'Muscles' },
    { id: 2, name: 'Blood' },
    { id: 3, name: 'Nerves' },
    { id: 4, name: 'Tissue' },
    { id: 5, name: 'All' }
];

export function LayerMenu({ isOpen, setIsOpen, onSelectLayer, onToggleSkeleton }: LayerMenuProps) {
    const animation = useRef(new Animated.Value(0)).current;
    const [showSkeleton, setShowSkeleton] = React.useState(true);

    useEffect(() => {
        Animated.spring(animation, {
            toValue: isOpen ? 1 : 0,
            useNativeDriver: true,
            friction: 8,
            tension: 50,
        }).start();
    }, [isOpen]);

    const translateY = animation.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
    const scale = animation.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
    const opacity = animation.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

    const pointerEvents = isOpen ? 'auto' : 'none';

    return (
        <>
            {isOpen && <Pressable style={styles.backdrop} onPress={() => setIsOpen(false)} />}

            <View style={styles.container} pointerEvents="box-none">

                <GlassPanel style={styles.roundButtonPanel}>
                    <TouchableOpacity style={styles.roundButton} activeOpacity={0.7} onPress={() => setIsOpen(!isOpen)}>
                        <Ionicons name="layers" size={24} color={Theme.text.color} />
                    </TouchableOpacity>
                </GlassPanel>

                <Animated.View
                    style={[
                        styles.listWrapper,
                        {
                            opacity,
                            transform: [{ translateY }, { scale }]
                        }
                    ]}
                    pointerEvents={pointerEvents}
                >
                    <GlassPanel style={styles.listPanel}>
                        {layers.map((l, index) => (
                            <View key={l.id} style={[styles.item, index === layers.length - 1 && styles.lastItem]}>
                                <TouchableOpacity
                                    style={styles.itemTouchArea}
                                    onPress={() => {
                                        setIsOpen(false);
                                        onSelectLayer(l.id);
                                    }}
                                >
                                    <Text style={styles.itemText}>{l.name}</Text>
                                </TouchableOpacity>
                                {l.id === 0 && (
                                    <TouchableOpacity 
                                        style={styles.checkboxTouchArea}
                                        onPress={() => {
                                            const newValue = !showSkeleton;
                                            setShowSkeleton(newValue);
                                            onToggleSkeleton?.(newValue);
                                        }}
                                    >
                                        <Ionicons 
                                            name={showSkeleton ? "checkbox" : "square-outline"} 
                                            size={22} 
                                            color={Theme.text.color} 
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        ))}
                    </GlassPanel>
                </Animated.View>

            </View>
        </>
    );
}

const styles = StyleSheet.create({
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 15 },
    container: { position: 'absolute', top: 60, right: 20, zIndex: 20, alignItems: 'flex-end' },

    roundButtonPanel: { borderRadius: 25, zIndex: 2 },
    roundButton: { width: 50, height: 50, justifyContent: 'center', alignItems: 'center' },

    listWrapper: {
        position: 'absolute',
        top: 60,
        right: 0,
        width: 140,
        zIndex: 1,
    },
    listPanel: {
        borderRadius: Theme.glass.borderRadius,
    },
    item: { 
        flexDirection: 'row', 
        alignItems: 'center',
        borderBottomWidth: 1, 
        borderBottomColor: Theme.glass.borderColor 
    },
    itemTouchArea: {
        flex: 1,
        paddingVertical: 14, 
        paddingHorizontal: 15,
    },
    checkboxTouchArea: {
        padding: 10,
        marginRight: 5,
    },
    lastItem: { borderBottomWidth: 0 },
    itemText: { color: Theme.text.color, fontSize: Theme.text.fontSize, fontFamily: Theme.fonts.contentBold }
});