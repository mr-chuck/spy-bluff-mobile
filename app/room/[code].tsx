import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { generateId } from '@/lib/uuid';
import { getRoom, saveRoom, deleteRoom } from '@/lib/storage';
import { getRandomWord, getWordHint } from '@/lib/words';
import { pickImpostors } from '@/lib/game-logic';
import { GameRoom, Player } from '@/lib/types';

// ── palette ────────────────────────────────────────────────────────────────
const C = {
  paper:    '#f1e8d2',
  card:     '#fbf6e6',
  ink:      '#1a1612',
  inkSoft:  '#5a4f3f',
  inkFaint: '#8a7d68',
  accent:   '#a8442a',
  success:  '#3f6e3f',
  rule:     'rgba(26,22,18,0.18)',
};

// ══════════════════════════════════════════════════════════════════════════
// Main screen
// ══════════════════════════════════════════════════════════════════════════
export default function RoomScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const roomCode = Array.isArray(code) ? code[0] : code ?? '';

  const [room, setRoom]       = useState<GameRoom | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!roomCode) return;
    const r = await getRoom(roomCode);
    setRoom(r);
    setLoading(false);
  }, [roomCode]);

  useEffect(() => { load(); }, [load]);

  const updateRoom = async (updates: Partial<GameRoom>) => {
    if (!room) return;
    const next = { ...room, ...updates };
    await saveRoom(next);
    setRoom(next);
  };

  if (loading) return <Spinner />;
  if (!room)   return <NotFound />;

  const leave = async () => { await deleteRoom(room.code); router.replace('/'); };

  if (room.status === 'lobby')   return <Lobby   room={room} onUpdate={updateRoom} onLeave={leave} />;
  if (room.status === 'playing') return <Reveal  room={room} onUpdate={updateRoom} onLeave={leave} />;
  if (room.status === 'results') return <Results room={room} onUpdate={updateRoom} onLeave={leave} />;

  return <NotFound />;
}


// ══════════════════════════════════════════════════════════════════════════
// LOBBY — host adds all player names
// ══════════════════════════════════════════════════════════════════════════
function Lobby({ room, onUpdate, onLeave }: {
  room: GameRoom;
  onUpdate: (u: Partial<GameRoom>) => Promise<void>;
  onLeave: () => void;
}) {
  const [newName, setNewName]   = useState('');
  const [nameError, setNameError] = useState('');
  const [starting, setStarting] = useState(false);

  const addPlayer = () => {
    const trimmed = newName.trim();
    if (!trimmed) { setNameError('Enter a name'); return; }
    if (room.players.some(p => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setNameError('Name already taken');
      return;
    }
    const player: Player = { id: generateId(), name: trimmed, isHost: false, isImpostor: false };
    onUpdate({ players: [...room.players, player] });
    setNewName('');
    setNameError('');
  };

  const removePlayer = (id: string) => {
    if (room.players.find(p => p.id === id)?.isHost) return; // can't remove host
    onUpdate({ players: room.players.filter(p => p.id !== id) });
  };

  const startGame = async () => {
    if (room.players.length < 3) return;
    setStarting(true);

    const impostorIds = pickImpostors(room.players, room.impostorCount);
    const { word, category } = getRandomWord();

    const players = room.players.map(p => ({
      ...p,
      isImpostor: impostorIds.includes(p.id),
    }));

    await onUpdate({
      status:       'playing',
      players,
      secretWord:   word,
      wordCategory: category,
      wordHint:     getWordHint(category),
      revealIndex:  0,
    });
    setStarting(false);
  };

  const canStart  = room.players.length >= 3;
  const shortBy   = Math.max(0, 3 - room.players.length);

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">

          {/* header */}
          <Text style={s.mono}>{room.code}  ·  OFFLINE</Text>
          <Text style={s.heading}>Waiting Room</Text>
          <View style={s.divider} />
          <Text style={s.mono} numberOfLines={1}>
            {room.impostorCount} IMPOSTOR{room.impostorCount > 1 ? 'S' : ''} · {room.players.length} PLAYER{room.players.length !== 1 ? 'S' : ''}
          </Text>

          {/* player list */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>THE CAST</Text>
            {room.players.map((p, i) => (
              <View key={p.id} style={s.playerRow}>
                <View style={s.playerAvatar}>
                  <Text style={s.playerAvatarText}>{p.name.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={s.playerName}>{p.name}</Text>
                {p.isHost
                  ? <Text style={s.badge}>HOST</Text>
                  : (
                    <TouchableOpacity onPress={() => removePlayer(p.id)} style={s.removeBtn}>
                      <Text style={s.removeBtnText}>✕</Text>
                    </TouchableOpacity>
                  )
                }
              </View>
            ))}
          </View>

          {/* add player */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>ADD PLAYER</Text>
            <View style={s.addRow}>
              <TextInput
                style={s.addInput}
                placeholder="Player name..."
                placeholderTextColor={C.inkFaint}
                value={newName}
                onChangeText={t => { setNewName(t); setNameError(''); }}
                maxLength={20}
                returnKeyType="done"
                onSubmitEditing={addPlayer}
              />
              <TouchableOpacity style={s.addBtn} onPress={addPlayer}>
                <Text style={s.addBtnText}>ADD</Text>
              </TouchableOpacity>
            </View>
            {!!nameError && <Text style={s.errorText}>{nameError}</Text>}
          </View>

          {/* begin */}
          <TouchableOpacity
            style={canStart ? s.primaryBtn : s.disabledBtn}
            onPress={startGame}
            disabled={!canStart || starting}
            activeOpacity={0.8}
          >
            <Text style={s.primaryBtnText}>
              {starting
                ? 'Starting...'
                : canStart
                ? `BEGIN · ${room.players.length} PLAYERS`
                : `NEED ${shortBy} MORE TO BEGIN`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.outlineBtn} onPress={onLeave}>
            <Text style={s.outlineBtnText}>← LEAVE & DELETE ROOM</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// REVEAL — pass-the-phone sealed envelope
// ══════════════════════════════════════════════════════════════════════════
function Reveal({ room, onUpdate, onLeave }: {
  room: GameRoom;
  onUpdate: (u: Partial<GameRoom>) => Promise<void>;
  onLeave: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const allDone = room.revealIndex >= room.players.length;

  // Current player whose turn it is
  const currentPlayer = room.players[room.revealIndex];

  const hideAndPass = async () => {
    setRevealed(false);
    await onUpdate({ revealIndex: room.revealIndex + 1 });
  };

  const endGame = () => {
    Alert.alert(
      'End Game & Reveal',
      'This will reveal the impostors to everyone. Ready?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reveal!', style: 'destructive', onPress: () => onUpdate({ status: 'results' }) },
      ]
    );
  };

  // Discussion phase (all players revealed)
  if (allDone) {
    return (
      <SafeAreaView style={s.safe}>
        <ScrollView style={s.scroll} contentContainerStyle={s.content}>
          <Text style={s.mono}>ROUND {room.round}</Text>
          <Text style={s.heading}>Discuss!</Text>
          <View style={s.divider} />

          <View style={[s.card, { marginVertical: 28 }]}>
            <Text style={s.cardLabel}>ALL ROLES REVEALED</Text>
            <Text style={s.discussText}>
              Everyone has seen their role.{'\n'}
              Talk it out — who's the impostor?
            </Text>
            <Text style={s.discussHint}>
              Clues given, suspicions raised.{'\n'}
              When you're ready to find out the truth…
            </Text>
          </View>

          <TouchableOpacity style={s.accentOutlineBtn} onPress={endGame} activeOpacity={0.8}>
            <Text style={s.accentOutlineBtnText}>HOST: REVEAL THE IMPOSTOR</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.outlineBtn} onPress={onLeave}>
            <Text style={s.outlineBtnText}>← LEAVE</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const isImpostor = currentPlayer?.isImpostor ?? false;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>

        {/* header */}
        <Text style={s.mono}>
          ROUND {room.round} · {room.revealIndex + 1} OF {room.players.length}
        </Text>

        {/* pass prompt (shown only before revealing) */}
        {!revealed && (
          <View style={s.passPrompt}>
            <Text style={s.passLabel}>PASS PHONE TO</Text>
            <Text style={s.passName}>{currentPlayer?.name}</Text>
          </View>
        )}

        {/* role header */}
        {revealed && (
          <View style={{ marginTop: 8, marginBottom: 4, alignItems: 'center' }}>
            <Text style={s.revealHeading}>
              {isImpostor ? 'Bad news.' : 'Read this once.'}
            </Text>
            <Text style={s.revealSubheading}>
              {isImpostor
                ? "You don't know the word. Bluff."
                : "Memorize it. Don't say it aloud."}
            </Text>
          </View>
        )}

        {/* sealed envelope or role card */}
        <View style={[s.card, revealed && isImpostor && s.cardImpostor, { marginTop: 20, marginBottom: 20 }]}>
          {!revealed ? (
            // sealed
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <Text style={s.cardLabel}>TOP SECRET</Text>
              <Text style={s.secretDots}>● ● ● ● ● ●</Text>
              <Text style={s.cardSubLabel}>Tap to reveal</Text>
            </View>
          ) : isImpostor ? (
            // impostor card
            <View style={{ alignItems: 'center', paddingVertical: 8 }}>
              <Text style={s.cardLabel}>CLASSIFIED</Text>
              <Text style={s.impostorWord}>YOU ARE THE{'\n'}IMPOSTOR</Text>
              <Text style={s.hintText}>
                Your hint: "{room.wordHint}"
              </Text>
            </View>
          ) : (
            // villager card
            <View style={{ alignItems: 'center', paddingVertical: 8 }}>
              <Text style={s.cardLabel}>THE WORD · {room.wordCategory.toUpperCase()}</Text>
              <Text style={s.wordText}>{room.secretWord}</Text>
              <Text style={s.cardSubLabel}>Don't say it directly</Text>
            </View>
          )}
        </View>

        {/* action button */}
        {!revealed ? (
          <TouchableOpacity style={s.primaryBtn} onPress={() => setRevealed(true)} activeOpacity={0.8}>
            <Text style={s.primaryBtnText}>REVEAL MY ROLE</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={s.darkBtn} onPress={hideAndPass} activeOpacity={0.8}>
            <Text style={s.primaryBtnText}>
              {room.revealIndex + 1 < room.players.length
                ? 'HIDE THE WORD'
                : 'DONE — START DISCUSSION'}
            </Text>
          </TouchableOpacity>
        )}

        <Text style={s.instruction}>
          {revealed
            ? 'DO NOT SHOW THE SCREEN TO OTHERS'
            : 'PASS THE DEVICE AROUND'}
        </Text>

        {/* progress dots */}
        <View style={s.dots}>
          {room.players.map((_, i) => (
            <View key={i} style={[
              s.dot,
              i < room.revealIndex  && s.dotDone,
              i === room.revealIndex && s.dotActive,
            ]} />
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// RESULTS — impostor reveal + word reveal + play again
// ══════════════════════════════════════════════════════════════════════════
function Results({ room, onUpdate, onLeave }: {
  room: GameRoom;
  onUpdate: (u: Partial<GameRoom>) => Promise<void>;
  onLeave: () => void;
}) {
  const impostors = room.players.filter(p => p.isImpostor);

  const playAgain = async () => {
    const { word, category } = getRandomWord();
    const impostorIds = pickImpostors(room.players, room.impostorCount);
    const players = room.players.map(p => ({ ...p, isImpostor: impostorIds.includes(p.id) }));
    await onUpdate({
      status:       'playing',
      players,
      secretWord:   word,
      wordCategory: category,
      wordHint:     getWordHint(category),
      revealIndex:  0,
      round:        room.round + 1,
      winner:       null,
    });
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>

        {/* header */}
        <Text style={s.mono}>ROUND {room.round} · THE VERDICT</Text>
        <Text style={s.heading}>Revealed</Text>
        <View style={s.divider} />

        {/* impostor reveal */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>THE IMPOSTOR{impostors.length > 1 ? 'S' : ''}</Text>
          {impostors.map(p => (
            <View key={p.id} style={[s.card, s.cardImpostor, { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 }]}>
              <View style={[s.playerAvatar, { backgroundColor: C.accent }]}>
                <Text style={[s.playerAvatarText, { color: C.paper }]}>{p.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.cardLabel}>IMPOSTOR</Text>
                <Text style={[s.playerName, { fontSize: 22, fontStyle: 'italic' }]}>{p.name}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* word reveal */}
        <View style={s.wordReveal}>
          <View style={[s.wordRevealBox, { borderColor: C.ink }]}>
            <Text style={s.wordRevealLabel}>THE REAL WORD</Text>
            <Text style={[s.wordRevealValue, { color: C.ink }]}>{room.secretWord}</Text>
          </View>
          <View style={[s.wordRevealBox, { borderColor: C.accent }]}>
            <Text style={[s.wordRevealLabel, { color: C.accent }]}>IMPOSTOR HAD</Text>
            <Text style={[s.wordRevealValue, { color: C.accent }]}>{room.wordHint}</Text>
          </View>
        </View>

        {/* all players */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>ALL PLAYERS</Text>
          {room.players.map(p => (
            <View key={p.id} style={[s.playerRow, p.isImpostor && { backgroundColor: 'rgba(168,68,42,0.07)' }]}>
              <View style={[s.playerAvatar, p.isImpostor && { backgroundColor: C.accent }]}>
                <Text style={[s.playerAvatarText, p.isImpostor && { color: C.paper }]}>
                  {p.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={s.playerName}>{p.name}</Text>
              {p.isImpostor && <Text style={[s.badge, { color: C.accent, borderColor: C.accent }]}>IMPOSTOR</Text>}
              {p.isHost && !p.isImpostor && <Text style={s.badge}>HOST</Text>}
            </View>
          ))}
        </View>

        {/* actions */}
        <TouchableOpacity style={s.primaryBtn} onPress={playAgain} activeOpacity={0.8}>
          <Text style={s.primaryBtnText}>PLAY AGAIN (SAME PLAYERS)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.outlineBtn} onPress={onLeave}>
          <Text style={s.outlineBtnText}>← BACK TO HOME</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// Utility screens
// ══════════════════════════════════════════════════════════════════════════
function Spinner() {
  return (
    <View style={[s.safe, { justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={s.mono}>LOADING...</Text>
    </View>
  );
}

function NotFound() {
  return (
    <SafeAreaView style={[s.safe, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
      <Text style={[s.mono, { color: C.accent, marginBottom: 8 }]}>ROOM NOT FOUND</Text>
      <Text style={[s.cardSubLabel, { textAlign: 'center', marginBottom: 24 }]}>
        This room may have been deleted or never existed.
      </Text>
      <TouchableOpacity style={s.primaryBtn} onPress={() => router.replace('/')} activeOpacity={0.8}>
        <Text style={s.primaryBtnText}>BACK TO HOME</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// Styles
// ══════════════════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.paper },
  scroll:  { flex: 1 },
  content: { padding: 24, paddingTop: 20, paddingBottom: 48 },

  // typography
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 10, fontWeight: '600', letterSpacing: 2,
    color: C.inkFaint, textTransform: 'uppercase',
    textAlign: 'center', marginBottom: 6,
  },
  heading: {
    fontSize: 42, fontStyle: 'italic', fontWeight: '500',
    color: C.ink, textAlign: 'center', lineHeight: 48,
  },
  divider: { height: 2, backgroundColor: C.ink, marginVertical: 10 },

  // sections
  section:      { marginBottom: 24 },
  sectionLabel: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: C.inkSoft, textTransform: 'uppercase',
    marginBottom: 12, borderBottomWidth: 1, borderColor: C.rule, paddingBottom: 6,
  },

  // players
  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 0.5, borderColor: C.rule,
  },
  playerAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#e9dec1', borderWidth: 1.5, borderColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  playerAvatarText: { fontSize: 16, fontWeight: '600', color: C.ink },
  playerName: { flex: 1, fontSize: 18, color: C.ink, fontStyle: 'italic' },
  badge: {
    fontSize: 9, fontWeight: '700', letterSpacing: 1.5,
    color: C.inkFaint, borderWidth: 1, borderColor: C.rule,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  removeBtn:     { padding: 6 },
  removeBtnText: { fontSize: 14, color: C.inkFaint },

  // add player row
  addRow:  { flexDirection: 'row', gap: 10 },
  addInput: {
    flex: 1, borderWidth: 1.5, borderColor: C.ink,
    backgroundColor: C.card, paddingVertical: 11,
    paddingHorizontal: 12, fontSize: 15, color: C.ink,
  },
  addBtn: {
    backgroundColor: C.ink, paddingHorizontal: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1.5,
    color: C.paper, textTransform: 'uppercase',
  },
  errorText: { fontSize: 11, color: C.accent, marginTop: 6, letterSpacing: 0.3 },

  // buttons
  primaryBtn: {
    backgroundColor: C.accent, paddingVertical: 18,
    alignItems: 'center', marginBottom: 12,
  },
  primaryBtnText: {
    fontSize: 12, fontWeight: '700', letterSpacing: 2,
    color: C.paper, textTransform: 'uppercase',
  },
  disabledBtn: {
    backgroundColor: 'rgba(168,68,42,0.35)', paddingVertical: 18,
    alignItems: 'center', marginBottom: 12,
  },
  darkBtn: {
    backgroundColor: C.ink, paddingVertical: 18,
    alignItems: 'center', marginBottom: 12,
  },
  outlineBtn: {
    borderWidth: 1.5, borderColor: C.ink,
    paddingVertical: 15, alignItems: 'center', marginBottom: 12,
  },
  outlineBtnText: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1.5,
    color: C.ink, textTransform: 'uppercase',
  },
  accentOutlineBtn: {
    borderWidth: 1.5, borderColor: C.accent,
    paddingVertical: 18, alignItems: 'center', marginBottom: 12,
  },
  accentOutlineBtnText: {
    fontSize: 12, fontWeight: '700', letterSpacing: 1.5,
    color: C.accent, textTransform: 'uppercase',
  },

  // sealed envelope / reveal
  passPrompt: { alignItems: 'center', marginVertical: 16 },
  passLabel: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: C.inkFaint, textTransform: 'uppercase', marginBottom: 4,
  },
  passName:  { fontSize: 36, fontStyle: 'italic', fontWeight: '500', color: C.ink },

  revealHeading: {
    fontSize: 28, fontStyle: 'italic', fontWeight: '500',
    color: C.ink, marginTop: 12, marginBottom: 4, textAlign: 'center',
  },
  revealSubheading: {
    fontSize: 14, fontStyle: 'italic', color: C.inkSoft, textAlign: 'center',
  },

  card: {
    borderWidth: 1.5, borderColor: C.ink,
    backgroundColor: C.card, padding: 24,
    shadowColor: C.ink, shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1, shadowRadius: 0, elevation: 4,
  },
  cardImpostor: { borderColor: C.accent, shadowColor: C.accent },

  cardLabel: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: C.inkSoft, textTransform: 'uppercase',
    textAlign: 'center', marginBottom: 12,
  },
  cardSubLabel: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 11, color: C.inkFaint, textAlign: 'center',
    marginTop: 10, letterSpacing: 0.5,
  },

  secretDots: { fontSize: 28, color: C.ink, textAlign: 'center', letterSpacing: 6, marginVertical: 16 },
  wordText:   { fontSize: 48, fontStyle: 'italic', fontWeight: '500', color: C.ink, textAlign: 'center', marginVertical: 16 },
  impostorWord: {
    fontSize: 30, fontWeight: '800', color: C.accent,
    textAlign: 'center', letterSpacing: 1, marginVertical: 16, lineHeight: 38,
  },
  hintText: {
    fontSize: 14, fontStyle: 'italic', color: C.inkSoft,
    textAlign: 'center', marginTop: 8,
  },

  instruction: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 9, fontWeight: '600', letterSpacing: 2,
    color: C.inkFaint, textTransform: 'uppercase',
    textAlign: 'center', marginTop: 4, marginBottom: 20,
  },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: C.rule },
  dotDone:   { backgroundColor: C.success },
  dotActive: { backgroundColor: C.accent, width: 10, height: 10, borderRadius: 5 },

  // discuss screen
  discussText: {
    fontSize: 18, fontStyle: 'italic', color: C.ink,
    textAlign: 'center', lineHeight: 26, marginBottom: 12,
  },
  discussHint: {
    fontSize: 13, fontStyle: 'italic', color: C.inkSoft,
    textAlign: 'center', lineHeight: 20,
  },

  // word reveal cards
  wordReveal: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  wordRevealBox: {
    flex: 1, borderWidth: 1.5, padding: 14,
    backgroundColor: C.card, alignItems: 'center',
  },
  wordRevealLabel: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 9, fontWeight: '700', letterSpacing: 1.5,
    color: C.inkSoft, textTransform: 'uppercase', marginBottom: 6,
  },
  wordRevealValue: { fontSize: 20, fontStyle: 'italic', fontWeight: '500' },
});
