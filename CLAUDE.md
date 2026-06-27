# Spy Bluff Mobile - Architecture & Setup Guide

## Project Summary
**React Native mobile version of Spy Bluff for Play Store deployment.**
- **Tech**: Expo 51, React Native 0.74, TypeScript
- **Target**: Android (Play Store) + iOS (App Store)
- **Primary Mode**: Offline sealed envelope (phone-passing mechanic)
- **Status**: Development phase - core game ready, needs testing & Play Store setup

## Game Architecture

### Data Flow
1. **Player creates/joins room** → stored in AsyncStorage
2. **Game starts** → random word selected, impostors assigned
3. **Role reveal (offline)** → sealed envelope UI
4. **Word hidden/passed** → other player reveals
5. **After all players** → show results (future feature)

### Offline Mode (Phone Passing)
- All game state stored locally on device
- Player taps "REVEAL MY ROLE" → sees word or impostor badge
- Player taps "HIDE THE WORD" → sealed envelope again
- Passes phone to next player
- Works completely without internet

## File Structure
```
spy_bluff_mobile/
├── app/                 # Expo Router pages
│   ├── _layout.tsx      # Root layout
│   ├── index.tsx        # Home page
│   └── room/[code].tsx  # Game room
├── lib/
│   ├── types.ts         # TypeScript interfaces
│   ├── words.ts         # 15×15 word matrix
│   ├── game-logic.ts    # Impostor selection, win conditions
│   └── storage.ts       # AsyncStorage utilities
├── app.json             # Expo config (app name, icon, Play Store details)
├── package.json         # Dependencies
└── tsconfig.json        # TypeScript config
```

## Key Technologies

### Expo Router
- File-based routing (similar to Next.js)
- `app/index.tsx` → home screen
- `app/room/[code].tsx` → game screen with dynamic code

### AsyncStorage
- Persistent local storage (offline support)
- Stores room state, player name/ID
- Survives app restart

### Styling
- React Native StyleSheet (no CSS, TypeScript objects)
- Paper color palette: #f1e8d2, ink: #1a1612, accent: #a8442a
- Same editorial aesthetic as web version

## Development Workflow

### Local Testing
```bash
cd spy_bluff_mobile
npm install
npm run android    # Android emulator (requires Android Studio)
npm run ios        # iOS simulator (requires macOS + Xcode)
```

### Build for Play Store
```bash
npm run build:android   # Generate APK/AAB via EAS
```

## Current Status & TODO

### ✅ Completed
- Home page with name input, mode selection
- Game room lobby with player list
- Offline sealed envelope UI
- Role reveal (word for villagers, "IMPOSTOR" badge for impostors)
- Hide/reveal toggle
- Game state persistence with AsyncStorage

### ⏳ To Do (Priority Order)
1. **Test** (THIS PHASE)
   - [ ] Test home page flow (create game)
   - [ ] Test offline mode with 3-4 players
   - [ ] Test sealed envelope reveal/hide toggle
   - [ ] Test impostor role assignment variation
   - [ ] Test data persistence after app restart

2. **Play Store Setup**
   - [ ] Create Expo account + EAS setup
   - [ ] Generate keystore for signing
   - [ ] Create Google Play Developer account
   - [ ] Set up app listing, screenshots, description
   - [ ] Build APK/AAB
   - [ ] Submit for review

3. **Online Mode** (Future)
   - [ ] Firebase or backend for real-time sync
   - [ ] Voting phase UI
   - [ ] Results screen
   - [ ] Round history

## Important Notes

### No Internet Required
- Offline mode designed for no connectivity
- Works entirely locally
- Perfect for parties/gatherings

### Room Code System
- 6-character codes (e.g., "AG4K2N")
- Stored locally on each device
- Multiple games possible simultaneously

### Player Persistence
- Player name/ID saved to device
- No accounts needed
- Allows quick rejoining

## Deployment Checklist
See `TESTING.md` for complete test scenarios before Play Store submission.
