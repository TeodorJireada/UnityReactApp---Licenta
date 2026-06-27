import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NoteCard {
    id: string;
    text: string;
    timestamp: number;
    partName: string;
    isStarred?: boolean;
}

interface NotesContextType {
    notes: NoteCard[];
    addNote: (partName: string, text: string) => void;
    updateNote: (id: string, text: string) => void;
    deleteNote: (id: string) => void;
    toggleStarNote: (id: string) => void;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export function NotesProvider({ children }: { children: React.ReactNode }) {
    const [notes, setNotes] = useState<NoteCard[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        loadNotes();
    }, []);

    const loadNotes = async () => {
        try {
            const stored = await AsyncStorage.getItem('@notes_data');
            if (stored) {
                setNotes(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Failed to load notes', e);
        } finally {
            setIsLoaded(true);
        }
    };

    const saveNotes = async (newNotes: NoteCard[]) => {
        setNotes(newNotes);
        try {
            await AsyncStorage.setItem('@notes_data', JSON.stringify(newNotes));
        } catch (e) {
            console.error('Failed to save notes', e);
        }
    };

    const addNote = (partName: string, text: string) => {
        const newNote: NoteCard = {
            id: Date.now().toString() + Math.random().toString(),
            text,
            timestamp: Date.now(),
            partName
        };
        // Insert at the beginning so the newest is always first
        saveNotes([newNote, ...notes]);
    };

    const updateNote = (id: string, text: string) => {
        const updated = notes.map(note => 
            note.id === id ? { ...note, text, timestamp: Date.now() } : note
        );
        // Sort to ensure the recently updated note bumps to the top
        saveNotes(updated.sort((a, b) => b.timestamp - a.timestamp));
    };

    const deleteNote = (id: string) => {
        saveNotes(notes.filter(note => note.id !== id));
    };

    const toggleStarNote = (id: string) => {
        const updated = notes.map(note => 
            note.id === id ? { ...note, isStarred: !note.isStarred } : note
        );
        saveNotes(updated);
    };

    if (!isLoaded) return null;

    return (
        <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, toggleStarNote }}>
            {children}
        </NotesContext.Provider>
    );
}

export function useNotes() {
    const context = useContext(NotesContext);
    if (context === undefined) {
        throw new Error('useNotes must be used within a NotesProvider');
    }
    return context;
}
