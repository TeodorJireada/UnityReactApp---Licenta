import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, KeyboardAvoidingView, Platform, Alert, ScrollView, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Theme } from '../../themes/theme';
import { GlassPanel } from '../../themes/GlassPanel';
import { AnimatedDotGrid } from '../../components/AnimatedDotGrid';
import { Ionicons } from '@expo/vector-icons';
import { useNotes } from '../../context/NotesContext';
import { ConfirmModal } from '../../components/ConfirmModal';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import { useRef } from 'react';
import { formatPartName } from '../../utils/stringUtils';

export default function NoteEditorScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { notes, updateNote, deleteNote } = useNotes();
    
    const note = notes.find(n => n.id === id);
    const [text, setText] = useState(note?.text || '');
    const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
    const richText = useRef<RichEditor>(null);

    useEffect(() => {
        if (note) {
            setText(note.text);
        }
    }, [note]);

    if (!note) {
        return (
            <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
                <AnimatedDotGrid />
                <Text style={styles.errorText}>Note not found.</Text>
                <GlassPanel style={styles.glassBackButton}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color={Theme.text.color} />
                    </TouchableOpacity>
                </GlassPanel>
            </View>
        );
    }

    const handleSave = () => {
        if (text.trim().length > 0) {
            updateNote(id, text.trim());
        }
        router.back();
    };

    const handleDelete = () => {
        setDeleteModalVisible(true);
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom }]}>
            <AnimatedDotGrid />
            <View style={styles.topBar}>
                <GlassPanel style={styles.glassBackButton}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButtonInner}>
                        <Ionicons name="chevron-back" size={24} color={Theme.text.color} />
                    </TouchableOpacity>
                </GlassPanel>
            </View>

            <View style={styles.titleRow}>
                <Text style={styles.largeTitle} numberOfLines={3}>{formatPartName(note.partName)}</Text>
                <View style={styles.headerRight}>
                    <TouchableOpacity onPress={handleDelete} style={styles.iconButton}>
                        <Ionicons name="trash-outline" size={24} color={Theme.colors.secondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSave} style={styles.saveButtonContainer}>
                        <View style={styles.saveButton}>
                            <Text style={styles.saveText}>Save</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.editorContainer}>
                <RichToolbar
                    editor={richText}
                    actions={[
                        actions.setBold,
                        actions.setItalic,
                        actions.insertBulletsList,
                        actions.insertOrderedList,
                        actions.heading1,
                    ]}
                    iconTint={Theme.colors.secondary}
                    selectedIconTint={Theme.colors.primary}
                    style={styles.toolbar}
                />
                <ScrollView 
                    style={{ flex: 1 }} 
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <RichEditor
                        ref={richText}
                        initialContentHTML={text}
                        onChange={setText}
                        placeholder="Start typing your note..."
                        editorStyle={{
                            backgroundColor: 'transparent',
                            color: Theme.text.color,
                            placeholderColor: 'rgba(255,255,255,0.4)',
                            contentCSSText: `
                                font-family: 'Manrope', sans-serif;
                                font-size: 18px;
                                line-height: 28px;
                                padding-bottom: ${insets.bottom + 24}px;
                            `
                        }}
                        editorInitializedCallback={() => {
                            richText.current?.commandDOM(`
                                var link = document.createElement('link');
                                link.rel = 'stylesheet';
                                link.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;700&display=swap';
                                document.head.appendChild(link);
                            `);
                        }}
                        style={styles.richEditor}
                    />
                </ScrollView>
            </View>

            <ConfirmModal 
                visible={isDeleteModalVisible}
                title="Delete Note"
                message="Are you sure you want to delete this note?"
                onConfirm={() => {
                    deleteNote(id as string);
                    setDeleteModalVisible(false);
                    router.back();
                }}
                onCancel={() => setDeleteModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Theme.colors.background,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Theme.spacing.md,
        paddingBottom: Theme.spacing.sm,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Theme.spacing.lg,
        paddingBottom: Theme.spacing.lg,
    },
    largeTitle: {
        flex: 1,
        color: Theme.text.color,
        fontSize: 32,
        fontFamily: Theme.fonts.title,
        marginRight: Theme.spacing.md,
    },
    glassBackButton: {
        borderRadius: 22,
        width: 44,
        height: 44,
    },
    iconButton: {
        padding: Theme.spacing.sm,
        marginLeft: -Theme.spacing.sm,
    },
    backButtonInner: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingRight: 2, // Optical centering for the chevron
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    saveButtonContainer: {
        borderRadius: Theme.radii.full,
    },
    saveButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: Theme.radii.full,
        backgroundColor: Theme.colors.primary,
    },
    saveText: {
        color: Theme.colors.background,
        fontFamily: Theme.fonts.title,
    },
    editorContainer: {
        height: 450,
        backgroundColor: 'rgba(20, 25, 35, 0.95)',
        borderRadius: Theme.radii.md,
        marginHorizontal: Theme.spacing.md,
        marginTop: 24,
        marginBottom: Theme.spacing.lg,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)', // ghost border
        overflow: 'hidden',
    },
    editor: {
        flex: 1,
        color: Theme.text.color,
        fontSize: 18,
        lineHeight: 28,
        padding: Theme.spacing.lg,
        fontFamily: Theme.fonts.content,
    },
    errorText: {
        color: '#fff',
        textAlign: 'center',
        marginTop: 40,
        fontSize: 18,
        fontFamily: Theme.fonts.content,
    },
    backButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingRight: 2, // Optical centering for the chevron
    },
    backText: {
        color: Theme.colors.primary,
        textAlign: 'center',
        fontSize: 16,
        fontFamily: Theme.fonts.contentBold,
    },
    toolbar: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: 'transparent',
    },
    richEditor: {
        flex: 1,
        backgroundColor: 'transparent',
        paddingHorizontal: Theme.spacing.md,
    },
});
