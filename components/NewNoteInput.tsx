import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../themes/theme';
import { useNotes } from '../context/NotesContext';

interface NewNoteInputProps {
    partName: string;
}

export interface NewNoteInputRef {
    saveAndClear: () => void;
    clear: () => void;
}

export const NewNoteInput = forwardRef<NewNoteInputRef, NewNoteInputProps>(({ partName }, ref) => {
    const [note, setNote] = useState('');
    const { addNote } = useNotes();

    const handleSaveNote = () => {
        if (note.trim().length > 0) {
            addNote(partName, note.trim());
            setNote('');
        }
    };

    useImperativeHandle(ref, () => ({
        saveAndClear: () => {
            if (note.trim().length > 0) {
                addNote(partName, note.trim());
            }
            setNote('');
        },
        clear: () => {
            setNote('');
        }
    }));

    return (
        <>
            <Text style={styles.sectionTitle}>New Note</Text>
            <View
                style={styles.inputWrapper}
                onStartShouldSetResponderCapture={() => false}
            >
                <TextInput
                    style={styles.textInput}
                    multiline
                    placeholder="Type a note..."
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={note}
                    onChangeText={setNote}
                />
                {note.trim().length > 0 && (
                    <TouchableOpacity style={styles.saveButtonContainer} onPress={handleSaveNote}>
                        <View style={styles.saveButton}>
                            <Ionicons name="add-circle" size={20} color={Theme.colors.background} />
                            <Text style={styles.saveButtonText}>Save Note</Text>
                        </View>
                    </TouchableOpacity>
                )}
            </View>
        </>
    );
});

const styles = StyleSheet.create({
    sectionTitle: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: Theme.spacing.sm,
        fontFamily: Theme.fonts.title,
    },
    inputWrapper: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        borderRadius: 12,
    },
    textInput: {
        color: Theme.text.color,
        padding: Theme.spacing.md,
        fontSize: 16,
        textAlignVertical: 'top',
        minHeight: 120,
        maxHeight: 150,
        fontFamily: Theme.fonts.content,
    },
    saveButtonContainer: {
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
        backgroundColor: Theme.colors.primary,
    },
    saveButtonText: {
        color: Theme.colors.background,
        marginLeft: 6,
        fontFamily: Theme.fonts.title,
    },
});
