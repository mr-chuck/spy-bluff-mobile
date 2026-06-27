# Spy Bluff Mobile - Testing Plan

## Test Phases

### Phase 1: Home Page & Game Creation
**Objective**: Verify home page flow and room creation

#### Test 1.1: Home Page UI
- [ ] Masthead displays "VOL. I · THE DAILY BLUFF"
- [ ] Title "Spy Bluff" renders in italic serif font
- [ ] Subtitle "BLUFF IT TILL YOU MAKE IT" displays correctly
- [ ] Description text is readable
- [ ] Color palette (paper #f1e8d2, text #1a1612) looks good

#### Test 1.2: Name Input
- [ ] Can type player name in input field
- [ ] Name persists after app restart
- [ ] Input clears when app starts fresh (first time)

#### Test 1.3: Mode Selection
- [ ] OFFLINE button toggles selection (black highlight)
- [ ] ONLINE button toggles selection (gray when not selected)
- [ ] Only one mode can be selected at a time
- [ ] Selected mode defaults to OFFLINE

#### Test 1.4: Create Game
- [ ] Click "CREATE NEW GAME" navigates to room page
- [ ] Room code is generated (6 uppercase letters)
- [ ] Room code displays at top of game page
- [ ] Game starts with "OFFLINE" or "ONLINE" label shown

---

### Phase 2: Offline Mode - Sealed Envelope
**Objective**: Test core offline game mechanic

#### Test 2.1: Game Start (First Player - Host)
- [ ] Player 1 (host) navigates to room page
- [ ] Game shows sealed envelope with:
  - [ ] Title: "A sealed envelope."
  - [ ] Instruction: "Tap below to peek at your role."
  - [ ] Card showing "TOP SECRET" with 6 black dots
  - [ ] Button "REVEAL MY ROLE"
  - [ ] Text at bottom: "PASS THE DEVICE AROUND"

#### Test 2.2: Reveal Role (Host)
- [ ] Click "REVEAL MY ROLE"
- [ ] Card animates/transitions to show content
- [ ] For villager: Shows "THE WORD · [CATEGORY]" and the actual word
- [ ] For impostor: Shows "CLASSIFIED" and "YOU ARE THE IMPOSTOR"
- [ ] Button changes to "HIDE THE WORD"
- [ ] Bottom text changes to "DO NOT SHOW THE PERSON NEXT TO YOU"

#### Test 2.3: Hide Role
- [ ] Click "HIDE THE WORD"
- [ ] Returns to sealed envelope state
- [ ] Button text back to "REVEAL MY ROLE"
- [ ] Bottom text back to "PASS THE DEVICE AROUND"
- [ ] Can toggle reveal/hide multiple times

#### Test 2.4: Multi-Player Test (3 Players - Offline)
- **Setup**: Create one room, join with 3 different device emulators
  - [ ] Player 1 (Host): Opens app, creates game
  - [ ] Player 2: Opens app, enters room code, joins
  - [ ] Player 3: Opens app, enters room code, joins
  
- **Lobby Phase**:
  - [ ] All 3 players appear in lobby list
  - [ ] "BEGIN · 3 PLAYERS" button enabled (only for host)
  - [ ] Non-host players see "WAITING FOR HOST TO START" message

- **Reveal Phase** (after host clicks BEGIN):
  - [ ] All players see sealed envelope
  - [ ] Each player reveals to check their role
  - [ ] **Impostor assignment check**:
    - [ ] Exactly 1 player is impostor (not random repetition)
    - [ ] Other 2 players see the same word
    - [ ] Impostor sees hint: "Something related to [CATEGORY]"

#### Test 2.5: Impostor Randomization (Multiple Games)
- [ ] Create 3-4 new games with same 3 players
- [ ] Check impostor assignment each game:
  - [ ] Game 1: Different player is impostor
  - [ ] Game 2: Different player is impostor  
  - [ ] Game 3: Different player is impostor
  - [ ] **Not always same player** ✓

#### Test 2.6: Word Variety
- [ ] Play multiple games and check words are different
- [ ] Verify word comes from one of 15 categories:
  - [ ] Fruits (Apple, Banana, etc.)
  - [ ] Animals (Lion, Tiger, etc.)
  - [ ] Countries (Japan, Brazil, etc.)
  - [ ] Sports (Basketball, Soccer, etc.)
  - [ ] Music, Food, Technology, Movies, Places, etc.
  - All 15 categories represented: ✓

---

### Phase 3: Data Persistence
**Objective**: Verify offline data survives app restart

#### Test 3.1: Room State Persistence
- [ ] Start a game with room code "ABC123"
- [ ] Players are added and shown
- [ ] **Force close app** (kill process)
- [ ] **Reopen app** and navigate back to room "ABC123"
- [ ] Room state is restored:
  - [ ] All players still there
  - [ ] Same word still assigned
  - [ ] Word hasn't changed

#### Test 3.2: Player Info Persistence
- [ ] Enter player name "Alice"
- [ ] Create game and play
- [ ] **Force close app**
- [ ] **Reopen app**
- [ ] Player name "Alice" auto-fills in home page
- [ ] Can create new game without re-entering name

#### Test 3.3: Multiple Rooms
- [ ] Create room "ABC123" with player "Alice"
- [ ] Create room "XYZ789" with same app/player
- [ ] Both rooms should be accessible
- [ ] State doesn't interfere between rooms

---

### Phase 4: Edge Cases & Error Handling

#### Test 4.1: No Name Entered
- [ ] Leave name field blank
- [ ] Click "CREATE NEW GAME"
- [ ] Should show error or prevent action
- [ ] Or: Alert saying "Please enter a name"

#### Test 4.2: Invalid Room Code
- [ ] Enter invalid code "123456"
- [ ] Click "JOIN"
- [ ] Should show error (room not found)
- [ ] Or: Gracefully handle missing room

#### Test 4.3: Minimum Players
- [ ] Start game with only 1 player (not possible - needs 3+)
- [ ] "BEGIN" button should be disabled with < 3 players
- [ ] Text shows "NEED X MORE PLAYERS"

#### Test 4.4: Empty or Corrupted Storage
- [ ] Clear AsyncStorage manually
- [ ] Reopen app
- [ ] App should load without crashing
- [ ] Home page displays normally

---

### Phase 5: Performance & Device Compatibility

#### Test 5.1: App Load Time
- [ ] App launches within 3 seconds
- [ ] Home page responsive to taps/input
- [ ] No lag when switching between screens

#### Test 5.2: Memory Usage
- [ ] Monitor RAM while playing (play ~10 games in a row)
- [ ] No memory leaks (RAM doesn't keep growing)
- [ ] App remains responsive

#### Test 5.3: Screen Sizes
- [ ] Test on different Android screen sizes:
  - [ ] Small phone (4-5")
  - [ ] Large phone (6-7")
  - [ ] Tablet (if possible)
- [ ] UI scales appropriately
- [ ] Text readable on all sizes
- [ ] Buttons/inputs sized appropriately

#### Test 5.4: Orientation
- [ ] Test in portrait mode (primary)
- [ ] Test in landscape mode (if supported)
- [ ] No crashes or layout issues

---

### Phase 6: Visual Design Verification

#### Test 6.1: Color Palette
- [ ] Paper background: #f1e8d2 ✓
- [ ] Text (ink): #1a1612 ✓
- [ ] Accent (buttons): #a8442a ✓
- [ ] Matches web version aesthetic ✓

#### Test 6.2: Typography
- [ ] Serif fonts used for titles/descriptions ✓
- [ ] Monospace font for labels ✓
- [ ] Consistent font sizing ✓
- [ ] Letter spacing looks "editorial" ✓

#### Test 6.3: Component Spacing
- [ ] Buttons have proper padding
- [ ] Cards have consistent margins
- [ ] Text is not cramped
- [ ] Visual hierarchy is clear

---

## Test Execution Checklist

### Before Testing
- [ ] Code is built and no compilation errors
- [ ] Emulator/device is running
- [ ] AsyncStorage is clean (fresh start)
- [ ] Test device has enough free space

### During Testing
- [ ] Log any issues with precise steps to reproduce
- [ ] Take screenshots of any visual problems
- [ ] Note performance issues (lag, slow transitions)
- [ ] Test both in development and production builds

### After Testing
- [ ] Document all findings
- [ ] Prioritize bugs by severity
- [ ] Create fixes for critical issues
- [ ] Re-test after fixes

---

## Test Results Template

### Test Session: [Date]
Device: [Device/Emulator Name]  
Build: [Dev/Prod]  

| Test # | Description | Status | Notes |
|--------|-------------|--------|-------|
| 1.1 | Home UI | ✓/✗ | [Any issues] |
| 1.2 | Name input | ✓/✗ | |
| ... | ... | ✓/✗ | |

**Blockers**: [Critical issues preventing submission]  
**Nice-to-haves**: [Polish items for future]

---

## Known Limitations (At This Phase)
- Online mode not implemented (future)
- No voting/results phase yet (future)
- No round history (future)
- No sound/haptics (future)
- Only English words (future: multilingual)

---

## Next Steps After Testing
1. Fix critical bugs
2. Re-test fixes
3. Set up Expo EAS build
4. Generate Play Store credentials
5. Submit for review
