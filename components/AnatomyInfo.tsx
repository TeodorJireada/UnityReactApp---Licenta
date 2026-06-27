import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../themes/theme';

interface AnatomyInfoProps {
    descriptionInfo: {
        description: string;
        url: string;
    } | null;
}

export function AnatomyInfo({ descriptionInfo }: AnatomyInfoProps) {
    if (!descriptionInfo) return null;

    return (
        <View style={{ marginBottom: Theme.spacing.lg }}>
            <Text style={styles.sectionTitle}>Information</Text>
            <Text style={[styles.cardText, { marginBottom: 10, color: 'rgba(255,255,255,0.9)' }]}>
                {descriptionInfo.description}
            </Text>
            <TouchableOpacity
                style={styles.moreButton}
                onPress={() => Linking.openURL(descriptionInfo.url)}
            >
                <Text style={styles.moreButtonText}>Read More on Wikipedia</Text>
                <Ionicons name="open-outline" size={16} color={Theme.colors.primary} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    sectionTitle: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Theme.spacing.sm,
        fontFamily: Theme.fonts.title,
    },
    cardText: {
        color: Theme.text.color,
        fontSize: 16,
        lineHeight: 24,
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
