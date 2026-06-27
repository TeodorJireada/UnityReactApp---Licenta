import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Theme } from '../themes/theme';

const SPACING = 24; // Distance between dots
const DOT_SIZE = 3; // Size of each dot

export function AnimatedDotGrid() {
    const { width, height } = Dimensions.get('window');
    
    // Add extra rows/cols to cover the translation distance without showing seams
    const cols = Math.ceil(width / SPACING) + 2;
    const rows = Math.ceil(height / SPACING) + 2;

    const waveValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {

        const startWave = () => {
            waveValue.setValue(0);
            Animated.timing(waveValue, {
                toValue: 1,
                duration: 10000, // Speed of the sweeping wave (half speed)
                easing: Easing.linear,
                useNativeDriver: true,
            }).start(() => startWave());
        };

        startWave();
    }, [waveValue]);



    const waveTranslateY = waveValue.interpolate({
        inputRange: [0, 1],
        outputRange: [-height, height], // Sweep completely across the screen
    });

    const dots = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            dots.push(
                <View
                    key={`${r}-${c}`}
                    style={[
                        styles.dot,
                        {
                            left: c * SPACING,
                            top: r * SPACING,
                        }
                    ]}
                />
            );
        }
    }

    return (
        <View style={styles.container} pointerEvents="none">
            <View 
                style={[
                    styles.gridWrapper,
                    {
                        width: cols * SPACING,
                        height: rows * SPACING,
                    }
                ]}
            >
                {dots}
            </View>

            <Animated.View style={[
                StyleSheet.absoluteFillObject,
                { 
                    height: height, 
                    transform: [{ translateY: waveTranslateY }] 
                }
            ]}>
                <LinearGradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    colors={[
                        'transparent', 
                        'rgba(11, 14, 21, 0.92)', 
                        'rgba(11, 14, 21, 0.92)', 
                        'transparent'
                    ]}
                    locations={[0, 0.4, 0.6, 1]}
                    style={{ flex: 1 }}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
    },
    gridWrapper: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    dot: {
        position: 'absolute',
        width: DOT_SIZE,
        height: DOT_SIZE,
        borderRadius: DOT_SIZE / 2,
        backgroundColor: 'rgba(255, 255, 255, 0.15)', // More visible
    }
});
