import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import RenderHtml, { defaultSystemFonts } from 'react-native-render-html';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedDotGrid } from '../components/AnimatedDotGrid';
import { ConfirmModal } from '../components/ConfirmModal';
import { NoteCard, useNotes } from '../context/NotesContext';
import { GlassPanel } from '../themes/GlassPanel';
import { Theme } from '../themes/theme';
import { formatPartName, truncateMiddle } from '../utils/stringUtils';

const groupNotesByDate = (notes: NoteCard[]) => {
    const groupsMap = new Map<string, NoteCard[]>();
    const starredNotes: NoteCard[] = [];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = today - 86400000;
    const sevenDaysAgo = today - 86400000 * 7;
    const thirtyDaysAgo = today - 86400000 * 30;

    notes.forEach(note => {
        if (note.isStarred) {
            starredNotes.push(note);
            return;
        }
        const noteDate = new Date(note.timestamp);
        const noteDay = new Date(noteDate.getFullYear(), noteDate.getMonth(), noteDate.getDate()).getTime();

        let groupTitle = "";
        if (noteDay === today) {
            groupTitle = "Today";
        } else if (noteDay === yesterday) {
            groupTitle = "Yesterday";
        } else if (noteDay > sevenDaysAgo) {
            groupTitle = "Previous 7 Days";
        } else if (noteDay > thirtyDaysAgo) {
            groupTitle = "Previous 30 Days";
        } else {
            groupTitle = noteDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }

        if (!groupsMap.has(groupTitle)) {
            groupsMap.set(groupTitle, []);
        }
        groupsMap.get(groupTitle)!.push(note);
    });

    const groups: { title: string; data: NoteCard[] }[] = [];
    if (starredNotes.length > 0) {
        groups.push({ title: 'Starred', data: starredNotes });
    }

    groupsMap.forEach((data, title) => {
        groups.push({ title, data });
    });

    return groups;
};

export default function NotebookScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { notes, deleteNote, toggleStarNote } = useNotes();
    const [searchQuery, setSearchQuery] = useState('');
    const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

    const filteredNotes = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return notes.filter(n =>
            n.text.toLowerCase().includes(query) ||
            n.partName.toLowerCase().includes(query)
        );
    }, [notes, searchQuery]);

    const scrollY = useRef(new Animated.Value(0)).current;
    const [titleWidth, setTitleWidth] = useState(0);
    const SCREEN_WIDTH = Dimensions.get('window').width;

    const titleTranslateX = scrollY.interpolate({
        inputRange: [-50, 0, 50],
        outputRange: [20 + (titleWidth / 2) - (SCREEN_WIDTH / 2), 20 + (titleWidth / 2) - (SCREEN_WIDTH / 2), 0],
        extrapolate: 'clamp'
    });

    const titleTranslateY = scrollY.interpolate({
        inputRange: [-50, 0, 50],
        outputRange: [50, 50, 0],
        extrapolate: 'clamp'
    });

    const titleScale = scrollY.interpolate({
        inputRange: [-50, 0, 50],
        outputRange: [1, 1, 20 / 34],
        extrapolate: 'clamp'
    });

    return (
        <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
            <AnimatedDotGrid />
            <View style={styles.header}>
                <GlassPanel style={styles.glassBackButton}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color={Theme.text.color} />
                    </TouchableOpacity>
                </GlassPanel>
                <View style={{ width: 44 }} />

                <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', paddingBottom: Theme.spacing.md }]} pointerEvents="none">
                    <Animated.Text
                        onLayout={(e) => setTitleWidth(e.nativeEvent.layout.width)}
                        style={[
                            styles.largeTitle,
                            {
                                marginTop: 0,
                                marginBottom: 0,
                                transform: [
                                    { translateX: titleTranslateX },
                                    { translateY: titleTranslateY },
                                    { scale: titleScale }
                                ]
                            }
                        ]}
                    >
                        Notebook
                    </Animated.Text>
                </Animated.View>
            </View>

            <Animated.ScrollView
                style={styles.scrollContent}
                contentContainerStyle={styles.scrollContainer}
                stickyHeaderIndices={[1]}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                <View style={{ height: 60 }} />

                <View style={{ backgroundColor: Theme.colors.background, paddingBottom: Theme.spacing.md, zIndex: 10 }}>
                    <View style={[styles.searchContainer, { marginBottom: 0 }]}>
                        <Ionicons name="search" size={20} color="rgba(255,255,255,0.5)" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search notes or body parts..."
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.5)" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                {filteredNotes.length === 0 ? (
                    <Text style={styles.emptyText}>No notes found.</Text>
                ) : (
                    groupNotesByDate(filteredNotes).map(group => (
                        <View key={group.title}>
                            <Text style={styles.timelineHeader}>{group.title}</Text>
                            {group.data.map(note => (
                                <TouchableOpacity
                                    key={note.id}
                                    style={styles.noteCard}
                                    onPress={() => router.push(`/note/${note.id}` as any)}
                                >
                                    <View style={styles.noteHeader}>
                                        <Text style={styles.partBadge}>{truncateMiddle(formatPartName(note.partName), 22)}</Text>
                                        <View style={{ flexDirection: 'row', gap: 12 }}>
                                            <TouchableOpacity
                                                onPress={(e) => { e.stopPropagation(); toggleStarNote(note.id); }}
                                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            >
                                                <Ionicons name={note.isStarred ? "star" : "star-outline"} size={22} color={note.isStarred ? "#FFD700" : Theme.colors.secondary} />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={(e) => {
                                                    e.stopPropagation();
                                                    setNoteToDelete(note.id);
                                                }}
                                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            >
                                                <Ionicons name="trash-outline" size={22} color={Theme.colors.secondary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <View style={styles.noteBody}>
                                        <View style={{ flex: 1, marginRight: 10, maxHeight: 80, overflow: 'hidden' }}>
                                            <RenderHtml
                                                contentWidth={SCREEN_WIDTH - 60}
                                                source={{ html: note.text }}
                                                systemFonts={[...defaultSystemFonts, Theme.fonts.content, Theme.fonts.contentBold, Theme.fonts.title]}
                                                baseStyle={{
                                                    color: Theme.text.color,
                                                    fontSize: 18,
                                                    fontFamily: Theme.fonts.content,
                                                    lineHeight: 28,
                                                    margin: 0,
                                                    padding: 0
                                                }}
                                                tagsStyles={{
                                                    b: { fontFamily: Theme.fonts.contentBold },
                                                    strong: { fontFamily: Theme.fonts.contentBold },
                                                    i: { fontStyle: 'italic' },
                                                    em: { fontStyle: 'italic' },
                                                    h1: { fontSize: 24, fontFamily: Theme.fonts.title, marginVertical: 8, color: Theme.text.color },
                                                    ul: { paddingLeft: 20, marginVertical: 4 },
                                                    ol: { paddingLeft: 20, marginVertical: 4 },
                                                    li: { marginBottom: 4 }
                                                }}
                                            />
                                        </View>
                                        <Text style={styles.noteDate}>
                                            {new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ))
                )}
            </Animated.ScrollView>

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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Theme.spacing.md,
        paddingBottom: Theme.spacing.md,
    },
    glassBackButton: {
        borderRadius: 22,
        width: 44,
        height: 44,
    },
    backButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingRight: 2,
    },
    headerTitle: {
        color: Theme.text.color,
        fontSize: 20,
        fontFamily: Theme.fonts.title,
    },
    largeTitle: {
        color: Theme.text.color,
        fontSize: 34,
        fontFamily: Theme.fonts.title,
        marginTop: Theme.spacing.sm,
        marginBottom: Theme.spacing.lg,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
        paddingHorizontal: Theme.spacing.md,
        height: 44,
        marginBottom: Theme.spacing.lg,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: Theme.text.color,
        fontSize: 16,
        fontFamily: Theme.fonts.content,
    },
    scrollContent: {
        flex: 1,
    },
    scrollContainer: {
        paddingHorizontal: Theme.spacing.md,
        paddingBottom: 40,
    },
    emptyText: {
        color: 'rgba(255,255,255,0.5)',
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
        fontFamily: Theme.fonts.content,
    },
    noteCard: {
        backgroundColor: 'rgba(20, 25, 35, 0.95)',
        borderRadius: 12,
        marginBottom: Theme.spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        overflow: 'hidden',
    },
    noteHeader: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        paddingHorizontal: Theme.spacing.md,
        paddingVertical: Theme.spacing.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    partBadge: {
        color: Theme.colors.primary,
        fontSize: 16,
        fontFamily: Theme.fonts.title,
        textTransform: 'uppercase',
    },
    noteBody: {
        paddingTop: 8,
        paddingHorizontal: Theme.spacing.md,
        paddingBottom: Theme.spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    noteDate: {
        color: Theme.colors.onSurfaceVariant,
        fontSize: 12,
        lineHeight: 28,
        textAlign: 'right',
        minWidth: 60,
        fontFamily: Theme.fonts.content,
    },
    noteText: {
        flex: 1,
        color: Theme.text.color,
        fontSize: 18,
        lineHeight: 28,
        marginRight: Theme.spacing.md,
        fontFamily: Theme.fonts.content,
    },
    timelineHeader: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 22,
        fontFamily: Theme.fonts.title,
        marginTop: Theme.spacing.lg,
        marginBottom: Theme.spacing.md,
        paddingHorizontal: Theme.spacing.sm,
    }
});
