# Munchkin Demo — AI / Copilot Context Reference

> **Purpose:** A single, dense document that gives an AI assistant (or any developer)
> everything needed to navigate, understand, and modify this project — without
> reading every doc or source file.
>
> Last updated: 2026-02-07

---

## 1. Project Identity

| Key | Value |
|-----|-------|
| **Name** | Munchkin Demo |
| **What** | A card game (inspired by the Munchkin board game) |
| **Stack** | React 18 + Phaser 3 (game engine) + Vite 5 |
| **Language** | JavaScript (ESM, no TypeScript) |
| **Entry** | `index.html` → `src/index.jsx` → `App.jsx` → `Game.jsx` → Phaser `GameScene` |
| **Dev server** | `npm run dev` (Vite, default port 3001) |
| **Build** | `npm run build` → `dist/` |

React is **only a bootstrap shell**. All gameplay lives in the Phaser scene graph.

---

## 2. File Map (what lives where)

```
Root
├── index.html                    # HTML entry
├── game.js                       # (legacy, unused by Vite)
├── package.json                  # deps: phaser ^3.90, react 18, vite 5
├── vite.config.js                # Vite + React plugin
│
├── docs/                         # All documentation
│
└── src/
    ├── index.jsx                 # ReactDOM.createRoot
    ├── App.jsx / App.css         # Root React component
    ├── components/
    │   └── Game.jsx              # Mounts Phaser.Game into a div
    │
    └── game/                     # === ALL GAME CODE ===
        │
        │  -- Core Models (data classes, no UI) --
        ├── Card.js               # Card class + CardType enum (MONSTER|EQUIPMENT|SPELL|TREASURE)
        ├── Deck.js               # Card collection; CARD_DEFINITIONS data array; shuffle/draw
        ├── Character.js          # Player avatar + 4 equipment slots; tryEquip/unequip logic
        ├── EquipmentSlot.js      # Single slot model
        ├── EquipmentTypes.js     # Subtype classifiers (isLightWeapon, isHeavyWeapon, etc.)
        ├── Hand.js               # Legacy hand container
        ├── Table.js              # Legacy table container
        │
        │  -- Scenes --
        ├── MenuScene.js          # Title screen; starts GameScene on click
        ├── GameScene.js          # ★ MAIN ORCHESTRATOR (336 lines)
        │
        │  -- Managers (pure logic, no Phaser objects) --
        ├── managers/
        │   ├── GameStateManager.js    # Data store: playerLevel, playerPower, playerHand[], playedCards[]
        │   ├── GamePlayManager.js     # Card effects via strategy map; play/undo/clear
        │   └── EquipmentManager.js    # Wrapper around Character equipment methods
        │
        │  -- Display (Phaser GameObjects) --
        ├── display/
        │   ├── HandDisplayManager.js        # Renders hand cards; drag-and-drop; emits events
        │   ├── CharacterDisplayManager.js   # Character panel + slot UI; emits slotClicked
        │   ├── PlayAreaRenderer.js          # Static central play zone rectangle
        │   └── CardColorScheme.js           # Card → hex colour lookup
        │
        │  -- Animation (Phaser Tweens) --
        ├── animation/
        │   ├── CardAnimator.js        # Stack, fade, move, hover, drag effects
        │   └── AnimationConfig.js     # Frozen timing/easing constants (STACK, FADE, MOVE, DRAG)
        │
        │  -- UI (HUD elements) --
        ├── ui/
        │   ├── UIManager.js           # Stats text, deck counter, buttons; emits button events
        │   └── buttons/
        │       ├── ButtonFactory.js   # Generic + specific button builders
        │       └── ButtonStyles.js    # Frozen style & position constants
        │
        │  -- Utilities --
        └── utils/
            ├── EventHelper.js         # ★ GameEvents constants + registerEvents/unregisterEvents
            ├── ArrayHelper.js         # removeFirst, removeAtIndex, findByProperty, uniqueBy, shuffle, drawRandom
            ├── PhaserHelper.js        # createRect, createText, addHoverEffect, makeInteractive
            ├── GeometryHelper.js      # calculateHandCardPosition, isInPlayArea, isInHandArea, isInCharacterArea
            └── DragHelper.js          # moveCardDuringDrag, returnCardToOriginal
```

---

## 3. Architecture at a Glance

```
                        ┌─────────────────────────┐
                        │   GameScene (orchestrator)│
                        └────┬───┬───┬───┬───┬────┘
         ┌───────────────────┤   │   │   │   ├───────────────────┐
         ▼                   ▼   ▼   ▼   ▼   ▼                   ▼
   GameStateManager    GamePlayManager  EquipmentManager      Core Models
   (pure data store)   (strategy map)   (Character wrapper)   Card, Deck,
                                                              Character…
         ▲                   ▲
         │ events            │ events
         ▼                   ▼
   ┌──────────┐   ┌──────────────────┐   ┌───────────────────┐
   │ UIManager│   │HandDisplayManager│   │CharacterDisplayMgr│
   └──────────┘   └──────────────────┘   └───────────────────┘
         │                   │
         ▼                   ▼
   ButtonFactory        CardAnimator  ←── AnimationConfig
   ButtonStyles         DragHelper, GeometryHelper, PhaserHelper
```

**Key rule:** Managers are pure JS (no Phaser objects). Display/UI classes own Phaser GameObjects. GameScene wires them together via events.

---

## 4. Event System (the backbone)

All event names are defined as constants in `src/game/utils/EventHelper.js → GameEvents`.

| Constant | String | Emitter | Payload | Handler (GameScene) |
|----------|--------|---------|---------|---------------------|
| `UI_MENU_CLICKED` | `ui:menuClicked` | UIManager | — | `returnToMenu()` |
| `UI_RESTART_CLICKED` | `ui:restartClicked` | UIManager | — | `restartGame()` |
| `UI_DRAW_CARD_CLICKED` | `ui:drawCardClicked` | UIManager | — | `drawNewCard()` |
| `UI_END_TURN_CLICKED` | `ui:endTurnClicked` | UIManager | — | `endTurn()` |
| `HAND_CARD_PLAY` | `hand:cardPlayRequested` | HandDisplayManager | `(card, index)` | `_playCard()` |
| `HAND_CARD_UNPLAY` | `hand:cardUnplayRequested` | HandDisplayManager | `(card)` | `_undoPlayCard()` |
| `HAND_CARD_EQUIP` | `hand:cardEquipRequested` | HandDisplayManager | `(card, cardRect, pointer)` | `_tryEquipCard()` |
| `CHARACTER_SLOT_CLICK` | `character:slotClicked` | CharacterDisplayManager | `(slotKey)` | `_unequipFromSlot()` |
| `ANIM_STACK_DONE` | `animation:stackingCompleted` | CardAnimator | — | *(future)* |
| `ANIM_FADE_DONE` | `animation:fadeCompleted` | CardAnimator | — | *(future)* |
| `ANIM_MOVE_DONE` | `animation:moveCompleted` | CardAnimator | `(cardRect)` | *(future)* |

**Wiring pattern** (in `GameScene.create()`):
```js
import { GameEvents, registerEvents } from './utils/EventHelper.js';

registerEvents(this, {
    [GameEvents.UI_MENU_CLICKED]:      () => this.returnToMenu(),
    [GameEvents.HAND_CARD_PLAY]:       this._playCard,
    // ...
}, this);
```

**Emitting pattern** (in any manager/display):
```js
this.scene.events.emit(GameEvents.HAND_CARD_PLAY, card, index);
```

---

## 5. Core Data Model

### CardType enum (frozen)
`MONSTER` · `EQUIPMENT` · `SPELL` · `TREASURE`

### Card properties
`type`, `subtype` (sword/axe/shield/boots/jacket or null), `name`, `power`, `description`, `id` (random), `equippedThisTurn` (transient bool).
Getters: `isEquipment`, `isMonster`, `isSpell`, `isTreasure`.

### Equipment subtypes & slots
| Subtype | Slot(s) | Hands |
|---------|---------|-------|
| `sword`, `dagger` | leftHand or rightHand | 1 |
| `axe`, `halberd` | leftHand **and** rightHand | 2 (heavy) |
| `shield` | leftHand or rightHand | 1 |
| `boots` | footwear | — |
| `jacket` | armor | — |

Heavy weapons occupy both hand slots. A heavy weapon blocks equipping any other hand item and vice versa.

### Deck: `CARD_DEFINITIONS` (in Deck.js)
30 cards total: 5 monsters, 13 equipment (4 swords, 3 axes, 3 shields, 3 boots, 3 armor), 3 spells, 3 treasures.

---

## 6. Game Flow (step by step)

### Startup
1. `create()` → `_initManagers()` → `_initDisplay()` → `_registerEvents()`
2. `deck.shuffle()` → `_drawInitialHand()` (5 cards)
3. Build UI (`uiManager.createUI`) and character panel

### Drawing a Card
`drawNewCard()` → guard (max 10) → `deck.drawCard()` → `gameState.addCardToHand()` → `_displayHand()`

### Playing a Card (drag to play area)
1. HandDisplayManager detects `dragend` in play zone
2. Emits `HAND_CARD_PLAY(card, index)`
3. `GameScene._playCard()` → `gamePlay.playCard()` (strategy map applies effect) → transfer card element → update UI

### Card Effects (strategy map in GamePlayManager)
| Type | Apply | Undo |
|------|-------|------|
| Monster | `+power` | `-power` |
| Treasure | `+1 level` | `-1 level` |
| Spell | `_handleSpell()` (TODO) | *(not yet)* |
| Equipment | *(nothing on play)* | *(nothing)* |

### Equipping (drag to character area)
1. Emits `HAND_CARD_EQUIP(card, cardRect, pointer)`
2. `GameScene._tryEquipCard()` → `equipment.tryEquipCard()` → `Character.tryEquip()` (slot routing)
3. On success: animate to slot, `+power`, mark `equippedThisTurn = true`
4. On second drag of same card: toggles unequip

### Ending a Turn
1. `endTurn()` → `cardAnimator.stackCardsWithPhysics()` (visual pile)
2. After 2 s delay → `_clearTable()`:
   - `fadeOutCards()` (remove non-equipped)
   - `gamePlay.clearPlayedCardsExceptEquipped()` (resets power to equipment-only)
   - Keep equipped elements, redraw hand after 600 ms

### Restart / Menu
`restartGame()` — full reset of state, new deck, redraw. `returnToMenu()` — switch to `MenuScene`.

---

## 7. Key API Quick Reference

### GameStateManager (pure data, no Phaser)
```
.playerLevel / .playerPower / .playerHand[] / .playedCards[]
.addCardToHand(card) / .removeCardFromHand(index|card) → boolean
.addPlayedCard(card) / .removePlayedCard(card) / .clearPlayedCards()
.isCardPlayed(card) → boolean
.increaseLevel() / .decreaseLevel() / .increasePower(n) / .decreasePower(n) / .setPower(n)
.getHandSize() / .getPlayedCardCount()
.resetGameState()
```

### GamePlayManager (strategy pattern)
```
.playCard(card, handIndex) → true
.undoPlayCard(card)
.canPlayToPlayArea(card) → boolean  // false for equipment
.canEquipCard(card) → boolean
.clearPlayedCardsExceptEquipped() → equipmentPower
.getStateSnapshot() → { level, power, handSize, playedCount }
```

### EquipmentManager (Character wrapper)
```
.tryEquipCard(card) → EquipmentSlot | null
.unequipFromSlot(slotKey) → Card | null
.getEquippedCards() → Card[]
.getEquipmentPower() → number
.isCardEquipped(card) → boolean
.clearAllEquipment()
.getSlot(slotKey) / .getAllSlots()
```

### Character
```
.slots: { leftHand, rightHand, footwear, armor }
.tryEquip(card) → EquipmentSlot | null
.unequipFromSlot(slot) → Card | null
.hasHeavyWeapon() / .hasConflictingEquipment(subtype)
.getEquipmentPower() / .getEquippedCards() / .clearEquipment()
```

### HandDisplayManager
```
.displayHand(hand[], playArea, canPlayCard(card)→bool)
.clearDisplay()
.getCardElements() / .removeCardElement(el)
.isCardPlayed(card) → bool   // overwritten by GameScene
```

### UIManager
```
.createUI(gameState, deck)
.updateLevelDisplay(n) / .updatePowerDisplay(n) / .updateDeckDisplay(n)
.updateAllDisplays(gameState, deck)
```

### CardAnimator
```
.stackCardsWithPhysics(cards, elements, playArea)
.fadeOutCards(elements, cards, equippedCards)
.moveCardTo(rect, x, y, onComplete?) / .moveCardToSlot(rect, x, y)
.setHoverEffect(rect, bool) / .onDragStartEffect(rect) / .resetCardScale(rect)
```

### Utility Helpers
- **ArrayHelper**: `removeFirst`, `removeAtIndex`, `findByProperty`, `uniqueBy`, `shuffle`, `drawRandom`
- **GeometryHelper**: `calculateHandCardPosition`, `isInPlayArea`, `isInHandArea`, `isInCharacterArea`
- **DragHelper**: `moveCardDuringDrag`, `returnCardToOriginal`
- **PhaserHelper**: `createRect`, `createText`, `addHoverEffect`, `addScaleHover`, `makeInteractive`, `setDepthWithText`
- **EventHelper**: `GameEvents` (constant map), `registerEvents(scene, map, ctx?)`, `unregisterEvents(scene, map, ctx?)`

---

## 8. Coding Conventions

| Rule | Detail |
|------|--------|
| **No nested if/else** | Guard clauses + early return everywhere |
| **Strategy maps over switch** | Frozen lookup objects for type dispatch |
| **Event-driven comms** | Managers/display emit; GameScene listens. Names in `GameEvents`. |
| **Data-driven defs** | Card/slot/text definitions are plain arrays/objects at file top |
| **Helpers over inline** | Use ArrayHelper, PhaserHelper, GeometryHelper, DragHelper |
| **JSDoc on public API** | `@param` and `@returns` on every export |
| **File < 200 lines** | Split into data + logic + display if growing |
| **Naming** | PascalCase classes, UPPER_SNAKE constants, `_camelCase` private, `namespace:camelCase` events, PascalCase.js files |

---

## 9. How-To Recipes

### Add a new card type
1. Add string to `CardType` in [Card.js](../src/game/Card.js)
2. Add a boolean getter to `Card` (e.g. `get isCurse()`)
3. Add entries to `CARD_DEFINITIONS` in [Deck.js](../src/game/Deck.js)
4. Add apply & undo strategies in [GamePlayManager.js](../src/game/managers/GamePlayManager.js)
5. Add a colour in [CardColorScheme.js](../src/game/display/CardColorScheme.js)

### Add a new card effect / spell
1. Edit `_handleSpell(card)` in [GamePlayManager.js](../src/game/managers/GamePlayManager.js)
2. (Optional) add undo logic in `_undoStrategies`

### Change button appearance
Edit [ButtonStyles.js](../src/game/ui/buttons/ButtonStyles.js) — all buttons read from here.

### Change animation speed
Edit frozen objects in [AnimationConfig.js](../src/game/animation/AnimationConfig.js) (`STACK.DURATION`, etc.)

### Add a new equipment slot
1. Add slot to `Character.js` constructor
2. Add slot data in [CharacterDisplayManager.js](../src/game/display/CharacterDisplayManager.js) `createCharacterDisplay()`

### Add a new event
1. Add constant to `GameEvents` in [EventHelper.js](../src/game/utils/EventHelper.js)
2. Emit from the relevant class: `this.scene.events.emit(GameEvents.MY_EVENT, payload)`
3. Listen in [GameScene.js](../src/game/GameScene.js) `_registerEvents()`

### Change hand/deck limits
- Max hand size: constant `MAX_HAND_SIZE` at top of [GameScene.js](../src/game/GameScene.js) (currently 10)
- Initial draw: constant `INITIAL_HAND_SIZE` (currently 5)

---

## 10. Known Gaps / TODOs

- Spell system is stub (`_handleSpell` shows an alert for Heal, nothing else)
- Spell undo is not implemented
- Animation completion events (`ANIM_STACK_DONE`, `ANIM_FADE_DONE`, `ANIM_MOVE_DONE`) are emitted but not yet consumed
- No unit tests exist (`npm test` is a no-op)
- `Hand.js` and `Table.js` are legacy wrappers still instantiated but minimally used
- `game.js` in root is a legacy file (Vite entry is `index.html` → `src/index.jsx`)
- `CardColorManager` listed in some docs may have been renamed to `CardColorScheme`
- No mobile/touch support

---

## 11. Quick Debugging Guide

| Symptom | Where to look |
|---------|---------------|
| Card won't play | `GamePlayManager.canPlayToPlayArea()` — returns false for equipment |
| Card won't equip | `EquipmentManager.tryEquipCard()` → `Character.tryEquip()` → slot conflict check |
| Power not updating | `GameScene._playCard()` → `GamePlayManager._applyCardEffect()` + UI update call |
| Button broken | `UIManager.createUI()` → `ButtonFactory` → event emission |
| Animation stutter | `AnimationConfig` — duration too low; also check browser DevTools Performance |
| Hand layout wrong | `HandDisplayManager.displayHand()` → `GeometryHelper.calculateHandCardPosition()` |
| State out of sync | Check that every `gameState.increase*` has a matching `uiManager.update*` call |
| Equipment ghost | `_handleUnequipOnUndo()` — must iterate all slots to clear multi-slot weapons |

---

## 12. Dependency Summary

```
phaser        ^3.90.0    Game engine
react         ^18.2.0    UI shell only
react-dom     ^18.2.0    DOM renderer
vite          ^5.0.0     Build tool (dev)
@vitejs/plugin-react ^4.2.0
```

No other runtime or dev dependencies. No test framework installed.

---

*This document is self-contained. When modifying this project, read this file first, then go directly to the relevant source file.*
