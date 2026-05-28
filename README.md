# Deck'd — Multiplayer Card Game App

A premium multiplayer iOS card game app built with Expo + React Native + Firebase. Play Poker, Go Fish, Spoons, and War with friends in real time.

## Tech Stack

- **Expo SDK 51** (React Native)
- **TypeScript** (strict mode)
- **Firebase** (Firestore + Anonymous Auth)
- **React Native Reanimated v3** (card animations)
- **Expo Router** (file-based navigation)
- **Zustand** (global state)
- **NativeWind** (Tailwind for React Native)

---

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** and follow the setup wizard
3. Once created, go to **Project Settings** (gear icon)

### 2. Enable Services

**Authentication:**
- In the Firebase console, go to **Authentication → Sign-in method**
- Enable **Anonymous** authentication
- Optionally enable **Google** sign-in

**Firestore:**
- Go to **Firestore Database → Create database**
- Start in **production mode** (you'll add rules next)
- Choose a region close to your users

### 3. Get Your Config

1. In **Project Settings → General → Your apps**
2. Click **Add app → iOS**
3. Register with your bundle identifier: `com.yourname.deckd`
4. Download **`GoogleService-Info.plist`**
5. Also copy the **Firebase config object** (apiKey, authDomain, etc.)

### 4. Add Config Files

Copy `GoogleService-Info.plist` into the `/ios` folder (after running `expo prebuild`):
```bash
npx expo prebuild --platform ios
cp ~/Downloads/GoogleService-Info.plist ios/deckd/
```

Create your environment file:
```bash
cp .env.example .env
```

Fill in `.env` with your Firebase config values:
```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

### 5. Deploy Firestore Security Rules

```bash
npm install -g firebase-tools
firebase login
firebase init firestore  # select your project
firebase deploy --only firestore:rules
```

Or paste the contents of `firestore.rules` directly into the Firestore Rules tab in the console.

---

## Development Setup

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start

# Run on iOS simulator
npx expo start --ios

# Run on physical device
npx expo start --tunnel
```

---

## Building for App Store (iOS)

### Prerequisites
- macOS with Xcode 15+
- Apple Developer account

### Steps

1. **Generate the Xcode project:**
   ```bash
   npx expo prebuild --platform ios
   ```

2. **Open in Xcode:**
   ```bash
   open ios/deckd.xcworkspace
   ```

3. **Configure signing:**
   - Select your project in the navigator
   - Go to **Signing & Capabilities**
   - Select your Team and ensure the Bundle ID matches `com.yourname.deckd`

4. **Archive and submit:**
   - Product → Archive
   - Window → Organizer → Distribute App

---

## Project Structure

```
app/
  (auth)/           # Login and guest auth screens
  (lobby)/          # Home, create, join, waiting room
  (game)/           # War, Go Fish, Spoons, Poker screens
components/
  cards/            # PlayingCard, CardHand, CardDeck, CardPile
  game/             # GameTable, PlayerSeat, ActionBar, etc.
  lobby/            # RoomCode, PlayerList, GameCard
  ui/               # Button, Modal, Toast, Avatar
lib/
  firebase/         # Firebase config, auth, and Firestore helpers
  games/            # Pure game logic (deck, war, gofish, spoons, poker)
  hooks/            # useGameState, useLobby, usePlayer, useAnimatedCard
store/              # Zustand stores (game, player, lobby)
constants/          # theme, cards, strings
types/              # TypeScript interfaces
```

---

## Multiplayer Architecture

The **host-as-referee** pattern is used for simplicity in v1:

1. All players subscribe to the room document via `onSnapshot`
2. Non-host players write their moves to the `actions` subcollection
3. The **host device** subscribes to new actions, validates them using the pure game logic functions in `/lib/games/`, and writes the updated `gameState` back to the room document
4. All players receive the updated state via their `onSnapshot` listeners

This avoids the need for Cloud Functions in v1, at the cost of the host device doing all game logic computation.

---

## Game Logic

All game logic is implemented as pure TypeScript functions in `/lib/games/` with no side effects, making them independently testable.

| File | Game | Key Functions |
|------|------|---------------|
| `deck.ts` | Shared | `createDeck`, `shuffle`, `deal`, `cardValue` |
| `war.ts` | War | `initWar`, `playRound`, `isWarGameOver` |
| `gofish.ts` | Go Fish | `initGoFish`, `askForCard`, `checkForBooks`, `isGoFishOver` |
| `spoons.ts` | Spoons | `initSpoons`, `passCard`, `grabSpoon`, `resolveSpoonRound` |
| `poker.ts` | Poker | `initPoker`, `dealHoleCards`, `playerAction`, `evaluateHand`, `determineWinner` |

---

## App Store Assets Required

Place these in `/assets/`:
- `icon.png` — 1024×1024 px app icon (ace of spades on dark green background)
- `splash.png` — Splash screen image

Generate with any design tool or use [Expo's icon generator](https://expo.dev/tools/icon-generator).
