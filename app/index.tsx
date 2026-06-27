import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { generateId } from '@/lib/uuid';
import { getPlayerName, savePlayerName, saveRoom } from '@/lib/storage';
import { getRandomWord, getWordHint } from '@/lib/words';
import { GameRoom } from '@/lib/types';

// ── palette ────────────────────────────────────────────────────────────────
const C = {
  paper:    '#f1e8d2',
  card:     '#fbf6e6',
  ink:      '#1a1612',
  inkSoft:  '#5a4f3f',
  inkFaint: '#8a7d68',
  accent:   '#a8442a',
  rule:     'rgba(26,22,18,0.18)',
};

export default function Home() {
  const [name, setName]       = useState('');
  const [players, setPlayers] = useState(4);   // 3–10
  const [error, setError]     = useState('');

  useEffect(() => {
    getPlayerName().then(n => { if (n) setName(n); });
  }, []);

  const adjust = (delta: number) =>
    setPlayers(p => Math.max(3, Math.min(10, p + delta)));

  const createGame = async () => {
    if (!name.trim()) { setError('Enter your name first'); return; }
    setError('');

    await savePlayerName(name.trim());
    const hostId = generateId();
    const code   = Math.random().toString(36).substring(2, 8).toUpperCase();
    const { word, category } = getRandomWord();

    const room: GameRoom = {
      code,
      status:       'lobby',
      mode:         'offline',
      players: [{
        id:         hostId,
        name:       name.trim(),
        isHost:     true,
        isImpostor: false,
      }],
      impostorCount: Math.max(1, Math.floor(players / 4)),
      secretWord:   word,
      wordCategory: category,
      wordHint:     getWordHint(category),
      revealIndex:  0,
      hostId,
      round:        1,
      createdAt:    Date.now(),
      winner:       null,
    };

    await saveRoom(room);
    router.push(`/room/${code}`);
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── masthead ── */}
          <Text style={s.masthead}>VOL. I · THE DAILY BLUFF</Text>
          <Text style={s.title}>Spy Bluff</Text>
          <View style={s.rule} />
          <Text style={s.subtitle}>BLUFF IT TILL YOU MAKE IT</Text>

          <Text style={s.tagline}>
            A party game where one of you is lying through their teeth,
            and the rest are about to find out.
          </Text>

          {/* ── name ── */}
          <Text style={s.label}>YOUR NAME</Text>
          <TextInput
            style={s.input}
            placeholder="Enter your name"
            placeholderTextColor={C.inkFaint}
            value={name}
            onChangeText={t => { setName(t); setError(''); }}
            maxLength={20}
            returnKeyType="done"
          />

          {/* ── player count ── */}
          <Text style={s.label}>NUMBER OF PLAYERS</Text>
          <View style={s.stepper}>
            <TouchableOpacity style={s.stepBtn} onPress={() => adjust(-1)}>
              <Text style={s.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={s.stepValue}>{players}</Text>
            <TouchableOpacity style={s.stepBtn} onPress={() => adjust(1)}>
              <Text style={s.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.stepHint}>
            {Math.max(1, Math.floor(players / 4))} impostor{Math.max(1, Math.floor(players / 4)) > 1 ? 's' : ''} · 3–10 players
          </Text>

          {/* ── error ── */}
          {!!error && <Text style={s.error}>{error}</Text>}

          {/* ── create ── */}
          <TouchableOpacity style={s.primaryBtn} onPress={createGame} activeOpacity={0.8}>
            <Text style={s.primaryBtnText}>CREATE OFFLINE GAME</Text>
          </TouchableOpacity>

          <Text style={s.footer}>NO ACCOUNT · NO ADS · NO MERCY</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.paper },
  scroll:  { flex: 1, backgroundColor: C.paper },
  content: { padding: 24, paddingTop: 48, paddingBottom: 48 },

  masthead: {
    textAlign: 'center', fontSize: 11, fontWeight: '600',
    letterSpacing: 2, color: C.inkFaint, marginBottom: 10,
  },
  title: {
    textAlign: 'center', fontSize: 52, fontStyle: 'italic',
    fontWeight: '500', color: C.ink, lineHeight: 56,
  },
  rule: {
    height: 2, backgroundColor: C.ink, marginVertical: 10, marginHorizontal: 0,
  },
  subtitle: {
    textAlign: 'center', fontSize: 11, fontWeight: '700',
    letterSpacing: 2.5, color: C.ink, marginBottom: 20,
  },
  tagline: {
    textAlign: 'center', fontSize: 15, fontStyle: 'italic',
    color: C.inkSoft, lineHeight: 22, marginBottom: 32,
    borderTopWidth: 0.5, borderBottomWidth: 0.5,
    borderColor: C.rule, paddingVertical: 16,
  },

  label: {
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: C.inkSoft, marginBottom: 8, textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1.5, borderColor: C.ink, backgroundColor: C.card,
    paddingVertical: 13, paddingHorizontal: 14,
    fontSize: 16, color: C.ink, marginBottom: 24,
  },

  stepper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: C.ink, marginBottom: 6,
  },
  stepBtn: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    backgroundColor: C.card,
  },
  stepBtnText: { fontSize: 22, color: C.ink, fontWeight: '400', lineHeight: 24 },
  stepValue: {
    flex: 1, textAlign: 'center', fontSize: 26, fontWeight: '600',
    color: C.ink, borderLeftWidth: 1.5, borderRightWidth: 1.5, borderColor: C.ink,
    paddingVertical: 10,
  },
  stepHint: {
    fontSize: 11, color: C.inkFaint, textAlign: 'center',
    letterSpacing: 0.5, marginBottom: 28,
  },

  error: {
    fontSize: 11, color: C.accent, textAlign: 'center',
    letterSpacing: 0.5, marginBottom: 12, fontWeight: '600',
  },

  primaryBtn: {
    backgroundColor: C.accent, paddingVertical: 18,
    alignItems: 'center', marginBottom: 16,
  },
  primaryBtnText: {
    fontSize: 13, fontWeight: '700', letterSpacing: 2,
    color: C.paper, textTransform: 'uppercase',
  },

  footer: {
    textAlign: 'center', fontSize: 10, letterSpacing: 1,
    color: 'rgba(26,22,18,0.35)', marginTop: 32,
  },
});
