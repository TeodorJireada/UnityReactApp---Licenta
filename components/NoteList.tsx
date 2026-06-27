import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import RenderHtml, { defaultSystemFonts } from 'react-native-render-html';
import { Theme } from '../themes/theme';
import { useNotes } from '../context/NotesContext';
import { ConfirmModal } from './ConfirmModal';

interface NoteListProps {
    partName: string;
}

export function NoteList({ partName }: NoteListProps) {
    const { width: SCREEN_WIDTH } = useWindowDimensions();
    const router = useRouter();
    const { notes, deleteNote, toggleStarNote } = useNotes();
    const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

    const partNotes = notes.filter(n => n.partName === partName);

    if (partNotes.length === 0) return null;

    return (
        <>
            <Text style={[styles.sectionTitle, { marginTop: Theme.spacing.lg }]}>My Notes</Text>
            {partNotes.map((card) => (
                <TouchableOpacity
                    key={card.id}
                    style={styles.noteCard}
                    onPress={() => router.push(`/note/${card.id}` as any)}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ flex: 1, marginRight: 10, maxHeight: 75, overflow: 'hidden' }}>
                            <RenderHtml
                                contentWidth={SCREEN_WIDTH - 120}
                                source={{ html: card.text }}
                                systemFonts={[...defaultSystemFonts, Theme.fonts.content, Theme.fonts.contentBold, Theme.fonts.title]}
                                baseStyle={{
                                    color: Theme.text.color,
                                    fontSize: 16,
                                    fontFamily: Theme.fonts.content,
                                    lineHeight: 24,
                                    margin: 0,
                                    padding: 0
                                }}
                                tagsStyles={{
                                    b: { fontFamily: Theme.fonts.contentBold },
                                    strong: { fontFamily: Theme.fonts.contentBold },
                                    i: { fontStyle: 'italic' },
                                    em: { fontStyle: 'italic' },
                                    h1: { fontSize: 22, fontFamily: Theme.fonts.title, marginVertical: 8, color: Theme.text.color },
                                    ul: { paddingLeft: 20, marginVertical: 4 },
                                    ol: { paddingLeft: 20, marginVertical: 4 },
                                    li: { marginBottom: 4 }
                                }}
                            />
                        </View>
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                onPress={() => toggleStarNote(card.id)}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name={card.isStarred ? "star" : "star-outline"} size={22} color={card.isStarred ? "#FFD700" : Theme.colors.secondary} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    setNoteToDelete(card.id);
                                }}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="trash-outline" size={22} color={Theme.colors.secondary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <Text style={styles.cardDate}>
                        {new Date(card.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </TouchableOpacity>
            ))}

            <ConfirmModal
                visible={noteToDelete !== null}
                title="Delete Note"
                message="Are you sure you want to delete this note?"
                onConfirm={() => {
                    if (noteToDelete) deleteNote(noteToDelete);
                    setNoteToDelete(null);
                }}
                onCancel={() => setNoteToDelete(null)}
            />
        </>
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
    noteCard: {
        backgroundColor: Theme.colors.surfaceVariant,
        borderRadius: 12,
        padding: Theme.spacing.md,
        marginBottom: Theme.spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    cardDate: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
        marginTop: 10,
        textAlign: 'right',
        fontFamily: Theme.fonts.content,
    },
});
