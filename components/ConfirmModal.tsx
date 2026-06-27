import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View, TouchableWithoutFeedback } from 'react-native';
import { Theme } from '../themes/theme';
import { Ionicons } from '@expo/vector-icons';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
}

export function ConfirmModal({ 
    visible, 
    title, 
    message, 
    onConfirm, 
    onCancel,
    confirmText = "Delete",
    cancelText = "Cancel",
    isDestructive = true
}: ConfirmModalProps) {
    const primaryColor = Theme.colors.primary;
    const backgroundColor = isDestructive ? '#ff4d4d' : primaryColor;

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onCancel}
        >
            <TouchableWithoutFeedback onPress={onCancel}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={styles.card}>
                            <Text style={styles.title}>{title}</Text>
                            <Text style={styles.message}>{message}</Text>
                            
                            <View style={styles.actions}>
                                <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
                                    <Text style={styles.cancelText}>{cancelText}</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity onPress={onConfirm} style={styles.confirmButtonContainer}>
                                    <View style={[styles.confirmButton, { backgroundColor }]}>
                                        <Text style={styles.confirmText}>{confirmText}</Text>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(11, 14, 21, 0.8)', // Deep Obsidian overlay
        justifyContent: 'center',
        alignItems: 'center',
        padding: Theme.spacing.lg,
    },
    card: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: 'rgba(20, 25, 35, 0.95)',
        borderRadius: 12,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)', // Ghost border
    },
    title: {
        color: Theme.text.color,
        fontSize: 24,
        fontFamily: Theme.fonts.title,
        marginBottom: 16,
        textAlign: 'center',
    },
    message: {
        color: Theme.colors.onSurfaceVariant,
        fontSize: 16,
        fontFamily: Theme.fonts.content,
        lineHeight: 24,
        textAlign: 'center',
        marginBottom: 32,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 16,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    cancelText: {
        color: Theme.text.color,
        fontSize: 16,
        fontFamily: Theme.fonts.title,
    },
    confirmButtonContainer: {
        flex: 1,
        borderRadius: 12,
    },
    confirmButton: {
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    confirmText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: Theme.fonts.title,
    },
});
