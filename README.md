# Hangman (Assembly: Endgame)

English | [简体中文](README.zh-CN.md)

A word-guessing game built with React + Vite. Keep the programming world safe from Assembly by guessing words before all 8 of your language chips are eliminated!

![Demo](./media/demo.gif)

## Live Demo

<a href="https://gotham-citizen.github.io/Hangman/">
  <img src="./media/demo.png" alt="Hangman Screenshot" width="600">
</a>

Click the image above or [here](https://gotham-citizen.github.io/Hangman/) to try it!

## Features

- 🎮 Classic hangman gameplay with an on-screen keyboard
- ⌨️ Physical keyboard support — press A–Z to guess while the on-screen keys stay in sync
- 🗑️ 8 programming languages as "chips" — each wrong guess eliminates one with a farewell message, leaving `Assembly` as the final boss
- 📈 4 difficulty levels (Easy / Medium / Hard / Expert) — words get longer as difficulty rises (5 → 6 → 7 → 8-9 letters)
- 💡 Hint system — reveal the word's category (animal, food, body part, action, etc.)
- 🏆 Win-streak progression — win 3 rounds in a row to unlock the next difficulty level
- 🥇 Best-streak tracking — your longest winning streak is remembered and matched once a round ends
- 💾 Full progress is saved to `localStorage` — difficulty, current word, guesses, win streak, and best streak all persist between sessions
- 🎉 Win/lose states with confetti animations (react-confetti)
- ♿ Accessibility support — screen-reader live announcements, localized `<html lang>`, dialog focus trapping, and visible focus states
- 📱 Fully responsive layout — fluid sizing scales from small phones to desktop
- 🌐 Multi-language UI (English / 简体中文 / Español), auto-detected from the browser language via react-i18next

## Tech Stack

- [React 19](https://react.dev)
- [TypeScript](https://www.typescriptlang.org) — strict typing for game state, props and storage
- [Vite](https://vite.dev)
- [react-i18next](https://react.i18next.com) — internationalization
- [clsx](https://github.com/lukeed/clsx) — conditional class names
- [react-confetti](https://github.com/alampros/react-confetti) — celebration animations
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) — unit and component tests

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production
npm run build

# Type-check the codebase
npm run typecheck

# Run ESLint
npm run lint

# Run the test suite
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
.npmrc                       # npm config (legacy-peer-deps for ESLint 10)
.github/
└── workflows/
    └── deploy.yml           # CI: lint, typecheck, test, build and deploy to GitHub Pages
components/
├── __tests__/
│   └── components.test.tsx  # Component tests
├── Chip.tsx                 # Programming language chip component
├── DifficultySelector.tsx   # Difficulty level buttons
├── GameStatus.tsx           # Win/lose/farewell status messages
├── Keyboard.tsx             # On-screen keyboard
├── LevelUpModal.tsx         # Level-up confirmation dialog
├── WinProgressModal.tsx     # Win-progress hint dialog
└── WordDisplay.tsx          # Hidden-word letter boxes
src/
├── assets/
│   └── fonts/               # Self-hosted Hanken Grotesk (.woff2)
├── test/
│   ├── App.test.tsx         # App integration tests
│   ├── App-next-level.test.tsx  # Level-up flow test with no next level
│   ├── i18n.test.ts         # i18n tests
│   ├── index.test.tsx       # App entry point tests
│   ├── setup.ts             # Vitest setup
│   ├── storage.test.ts      # localStorage tests
│   ├── utils.test.ts        # Utility tests
│   └── utils-edge.test.ts   # Utility edge-case tests
├── App.tsx                  # Main game component (state + logic)
├── constants.ts             # Shared constants (difficulty order, alphabet, win threshold)
├── languages.ts             # Language chip data
├── words.ts                 # Word list with categories
├── utils.ts                 # Difficulty → word-length map & random word picker
├── storage.ts               # localStorage load/save helpers
├── index.tsx                # App entry point
├── index.css                # Global styles + design tokens (spacing, type, color, z-index)
├── vite-env.d.ts            # Vite and environment type declarations
└── utils/
    ├── i18n.ts              # i18next configuration
    └── locales/
        ├── en/translation.ts  # English translations
        ├── es/translation.ts  # Spanish translations
        └── zh/translation.ts  # Chinese translations
```

## Gameplay

1. A random word is picked from `src/words.ts` based on the current difficulty (Easy: 5 letters, Medium: 6, Hard: 7, Expert: 8-9).
2. The player guesses letters using the on-screen keyboard or their physical keyboard (A–Z).
3. Each correct guess reveals the letter in the word; each wrong guess "eliminates" a programming language chip with a farewell message.
4. The game is lost when 8 chips are gone (Assembly remains as the boss), and won once every letter in the word has been guessed.
5. After a win, the winning streak increases — reach 3 consecutive wins to unlock the next difficulty level.
6. Your best streak is tracked and shown in the header once a round finishes.
7. Stuck? Use the **Hint** button to reveal the word's category.