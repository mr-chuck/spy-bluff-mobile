# Spy Bluff Mobile - Code Index

## Quick Project Info
- **Type**: React Native + Expo 51
- **Status**: Ready for testing (home page, offline game flow complete)
- **Target**: Play Store (Android) + App Store (iOS)
- **Primary Feature**: Offline sealed envelope (phone-passing game)

## File Structure

### Configuration
- **app.json** (30 lines) - Expo config: app name, icon, bundle ID, Play Store details
- **package.json** - Dependencies, build scripts (dev, android, ios, build:android)
- **tsconfig.json** - TypeScript config
- **CLAUDE.md** - Full architecture guide
- **TESTING.md** - Comprehensive test plan (6 phases)

### App Pages (Expo Router)
- **app/_layout.tsx** (20 lines) - Root layout, StatusBar, Stack navigation
- **app/index.tsx** (220 lines) - Home page: name input, mode toggle, create/join room
- **app/room/[code].tsx** (400+ lines) - Main game page: lobby, offline sealed envelope

### Game Logic (`lib/`)
- **types.ts** (50 lines) - Player, GameRoom, RoundSnapshot, VoteResult interfaces
- **words.ts** (90 lines) - 15 × 15 word matrix + getRandomWord() + getWordHint()
- **game-logic.ts** (60 lines) - pickImpostors(), tallyVotesAndCheckWin(), saveRoundSnapshot()
- **storage.ts** (70 lines) - AsyncStorage wrappers for room, player name/ID persistence

### Entry Point
- **index.ts** (15 lines) - Registers root component for Expo

## Key Features Implemented

### ✅ Home Page
- Name input field (with persistence)
- Game mode toggle (OFFLINE / ONLINE)
- "CREATE NEW GAME" button → generates room code
- "JOIN" with room code entry
- Editorial design aesthetic (matches web version)

### ✅ Offline Game Mode
- Sealed envelope UI with "TOP SECRET" card
- "REVEAL MY ROLE" button → shows word (villager) or "YOU ARE THE IMPOSTOR" (impostor)
- "HIDE THE WORD" button → returns to sealed envelope
- Role toggle works unlimited times (for phone passing)
- Impostor gets hint: "Something related to [CATEGORY]"
- Host-only "END GAME & REVEAL" button (for future results screen)

### ✅ Game State & Persistence
- Room data stored in AsyncStorage (offline support)
- Player name/ID saved to device
- Survives app restart
- Multiple games can exist simultaneously

## Testing & Deployment

### Test Plan
Full testing guide in **TESTING.md** with 6 phases:
1. Home page & game creation
2. Offline mode sealed envelope mechanics
3. Data persistence & app restart
4. Edge cases & error handling
5. Performance & device compatibility
6. Visual design verification

### Next Steps for Play Store
1. Complete TESTING.md checklist
2. Set up EAS build system
3. Generate Android keystore
4. Create Google Play Developer account
5. Build APK/AAB with `npm run build:android`
6. Submit for Play Store review

## Key Functions & Components

| Item | Location | Purpose |
|------|----------|---------|
| `pickImpostors()` | lib/game-logic.ts | Random impostor selection (prefers non-host) |
| `getRandomWord()` | lib/words.ts | Returns random word from 15 categories |
| `saveRoom() / getRoom()` | lib/storage.ts | Persist game state to AsyncStorage |
| Home Page | app/index.tsx | Entry point: create/join game |
| Game Room | app/room/[code].tsx | Main game: lobby, offline reveal/hide |

## Design System
- **Paper**: #f1e8d2 (background)
- **Ink**: #1a1612 (text/borders)
- **Accent**: #a8442a (buttons, highlights)
- **Editorial Style**: Serif titles, monospace labels
- **Platform**: React Native StyleSheet (no CSS)

## Development Commands
```bash
npm run start      # Start Expo dev server
npm run android    # Run on Android emulator
npm run ios        # Run on iOS simulator (macOS only)
npm run build:android  # Build for Play Store (requires EAS)
```

## Known TODOs (Not in Scope Yet)
- Online multiplayer sync
- Voting phase UI
- Results screen with word reveal
- Round history tracking
- Sound effects / haptics
- Multiple languages
