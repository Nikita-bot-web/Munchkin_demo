# Munchkin Demo – API Reference

> Auto-generated reference for every public class, method, event, and helper.
> Use this document when building new features, fixing bugs, or onboarding.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Event System](#event-system)
3. [Core Models](#core-models)
4. [Managers](#managers)
5. [Display Layer](#display-layer)
6. [Animation](#animation)
7. [UI](#ui)
8. [Utilities / Helpers](#utilities--helpers)
9. [Scenes](#scenes)
10. [React Shell](#react-shell)

---

## Architecture Overview

```
React Shell (App.jsx → Game.jsx)
  └── Phaser.Game
        ├── MenuScene
        └── GameScene  (orchestrator)
              ├── Managers    – pure logic, no Phaser objects
              │   ├── GameStateManager
              │   ├── GamePlayManager
              │   └── EquipmentManager
              ├── Models      – data classes
              │   ├── Card / CardType
              │   ├── Deck
              │   ├── Character
              │   ├── EquipmentSlot
              │   └── EquipmentTypes
              ├── Display     – visual rendering
              │   ├── HandDisplayManager
              │   ├── CharacterDisplayManager
              │   ├── PlayAreaRenderer
              │   └── CardColorScheme
              ├── Animation
              │   ├── CardAnimator
              │   └── AnimationConfig
              └── UI
                  ├── UIManager
                  └── ButtonFactory / ButtonStyles
```

### Key Design Patterns

| Pattern | Where | Why |
|---------|-------|-----|
| **Event Bus** | All managers ↔ GameScene | Decouples modules; single source of truth in `EventHelper.js` |
| **Strategy Map** | `GamePlayManager` | Card-effect dispatch without if/else chains |
| **Lookup Map** | `Character.tryEquip()` | Equipment routing without nested conditionals |
| **Data-Driven** | `Deck.js`, `HandDisplayManager` | Card definitions & text templates as plain arrays |
| **Guard Clause** | Every method | Early-return instead of deep nesting |

---

## Event System

All event names live in **`src/game/utils/EventHelper.js`** → `GameEvents`.

### Event Catalogue

| Constant | String value | Emitted by | Payload |
|----------|-------------|------------|---------|
| `UI_MENU_CLICKED` | `ui:menuClicked` | UIManager | *(none)* |
| `UI_RESTART_CLICKED` | `ui:restartClicked` | UIManager | *(none)* |
| `UI_DRAW_CARD_CLICKED` | `ui:drawCardClicked` | UIManager | *(none)* |
| `UI_END_TURN_CLICKED` | `ui:endTurnClicked` | UIManager | *(none)* |
| `HAND_CARD_PLAY` | `hand:cardPlayRequested` | HandDisplayManager | `(card, index)` |
| `HAND_CARD_UNPLAY` | `hand:cardUnplayRequested` | HandDisplayManager | `(card)` |
| `HAND_CARD_EQUIP` | `hand:cardEquipRequested` | HandDisplayManager | `(card, cardRect, pointer)` |
| `CHARACTER_SLOT_CLICK` | `character:slotClicked` | CharacterDisplayManager | `(slotKey)` |
| `ANIM_STACK_DONE` | `animation:stackingCompleted` | CardAnimator | *(none)* |
| `ANIM_FADE_DONE` | `animation:fadeCompleted` | CardAnimator | *(none)* |
| `ANIM_MOVE_DONE` | `animation:moveCompleted` | CardAnimator | `(cardRect)` |

### Helper Functions

```js
import { GameEvents, registerEvents, unregisterEvents } from './utils/EventHelper.js';

// Register many listeners at once
registerEvents(scene, {
  [GameEvents.UI_MENU_CLICKED]: () => scene.returnToMenu(),
  [GameEvents.HAND_CARD_PLAY]:  (card, i) => scene._playCard(card, i),
}, context);

// Clean up
unregisterEvents(scene, eventMap, context);
```

---

## Core Models

### Card (`src/game/Card.js`)

```js
import { Card, CardType } from './Card.js';
```

| Member | Type | Description |
|--------|------|-------------|
| `CardType.MONSTER` | `string` | `'monster'` |
| `CardType.EQUIPMENT` | `string` | `'equipment'` |
| `CardType.SPELL` | `string` | `'spell'` |
| `CardType.TREASURE` | `string` | `'treasure'` |

**Constructor:** `new Card(name, type, power, subtype?)`

| Property / Getter | Returns | Notes |
|-------------------|---------|-------|
| `.name` | `string` | Card display name |
| `.type` | `string` | One of `CardType.*` |
| `.power` | `number` | Power value |
| `.subtype` | `string\|null` | Equipment subtype (sword, axe, boots, etc.) |
| `.equippedThisTurn` | `boolean` | Reset each turn in `_clearTable()` |
| `.isEquipment` | `boolean` | Getter: `type === 'equipment'` |
| `.isMonster` | `boolean` | Getter |
| `.isSpell` | `boolean` | Getter |
| `.isTreasure` | `boolean` | Getter |

---

### Deck (`src/game/Deck.js`)

```js
import { Deck } from './Deck.js';
```

Built from a `CARD_DEFINITIONS` data array (each entry is `[name, type, power, subtype?]`).

| Method / Getter | Returns | Description |
|-----------------|---------|-------------|
| `.cards` | `Card[]` | All remaining cards |
| `.remaining` | `number` | Cards left in deck |
| `.isEmpty` | `boolean` | `true` if no cards left |
| `.shuffle()` | `void` | Fisher-Yates in-place shuffle |
| `.drawCard()` | `Card\|null` | Draw from top |
| `.drawRandom()` | `Card\|null` | Draw random card |

---

### Character (`src/game/Character.js`)

```js
import { Character } from './Character.js';
```

| Property | Type | Description |
|----------|------|-------------|
| `.slots` | `{ leftHand, rightHand, footwear, armor }` | `EquipmentSlot` instances |
| `.position` | `{ x, y }` | Screen position |
| `.width` / `.height` | `number` | Visual dimensions |

| Method | Returns | Description |
|--------|---------|-------------|
| `.tryEquip(card)` | `EquipmentSlot\|null` | Auto-routes to correct slot |
| `.unequipFromSlot(slot)` | `Card\|null` | Handles heavy weapon cleanup |
| `.hasHeavyWeapon()` | `boolean` | Any 2-hand weapon equipped? |
| `.hasConflictingEquipment(subtype)` | `boolean` | Would adding this conflict? |
| `.getEquipmentPower()` | `number` | Sum of unique card powers |
| `.getEquippedCards()` | `Card[]` | Deduplicated list |
| `.clearEquipment()` | `void` | Unequip everything |

---

### EquipmentSlot (`src/game/EquipmentSlot.js`)

| Method | Returns | Description |
|--------|---------|-------------|
| `.isOccupied()` | `boolean` | Has a card? |
| `.canEquip(card, character)` | `boolean` | Is this card allowed here? |
| `.equip(card)` | `void` | Place card in slot |
| `.unequip()` | `Card\|null` | Remove & return card |
| `.getPower()` | `number` | Power of equipped card (0 if empty) |

---

### EquipmentTypes (`src/game/EquipmentTypes.js`)

Pure functions – no state.

| Function | Returns | Description |
|----------|---------|-------------|
| `isLightWeapon(subtype)` | `boolean` | sword, dagger, etc. |
| `isHeavyWeapon(subtype)` | `boolean` | axe, halberd, etc. |
| `isFootwear(subtype)` | `boolean` | boots |
| `isArmor(subtype)` | `boolean` | jacket, shield |
| `getSlotsRequired(subtype)` | `number` | 1 or 2 |

---

## Managers

### GameStateManager (`src/game/managers/GameStateManager.js`)

Pure data store – **no Phaser dependency**.

| Property | Type | Description |
|----------|------|-------------|
| `.playerLevel` | `number` | Current level |
| `.playerPower` | `number` | Current power |
| `.playerHand` | `Card[]` | Cards in hand |
| `.playedCards` | `Card[]` | Cards on the table |

| Method | Returns | Description |
|--------|---------|-------------|
| `.addCardToHand(card)` | `void` | Push to hand |
| `.removeCardFromHand(card)` | `boolean` | Remove first match |
| `.playCard(card)` | `void` | Move hand → played |
| `.unplayCard(card)` | `void` | Move played → hand |
| `.removePlayedCard(card)` | `boolean` | Remove from played |
| `.isCardPlayed(card)` | `boolean` | Is card on table? |
| `.getHandSize()` | `number` | |
| `.getPlayedCardCount()` | `number` | |
| `.increasePower(amount)` | `void` | |
| `.decreasePower(amount)` | `void` | |
| `.resetGameState()` | `void` | Full reset |

---

### GamePlayManager (`src/game/managers/GamePlayManager.js`)

Card effect application using **strategy maps**.

| Method | Returns | Description |
|--------|---------|-------------|
| `.playCard(card, index)` | `void` | Apply card effect & move to played |
| `.undoPlayCard(card)` | `void` | Reverse effect & move back to hand |
| `.canPlayToPlayArea(card)` | `boolean` | Is playing allowed? |
| `.clearPlayedCardsExceptEquipped()` | `void` | End-of-turn cleanup |

**Strategy Maps** (internal):
- `_applyStrategies[CardType.MONSTER]` → level +1
- `_applyStrategies[CardType.SPELL]` → `_handleSpell()`
- `_applyStrategies[CardType.TREASURE]` → power + card.power
- `_applyStrategies[CardType.EQUIPMENT]` → *(no immediate effect)*

---

### EquipmentManager (`src/game/managers/EquipmentManager.js`)

Thin wrapper around `Character` equipment logic.

| Method | Returns | Description |
|--------|---------|-------------|
| `.tryEquipCard(card)` | `EquipmentSlot\|null` | Equip to best slot |
| `.unequipFromSlot(slotKey)` | `Card\|null` | Remove from named slot |
| `.getEquippedCards()` | `Card[]` | Delegates to Character |
| `.getEquipmentPower()` | `number` | Delegates to Character |
| `.isCardEquipped(card)` | `boolean` | |
| `.clearAllEquipment()` | `void` | |
| `.getSlot(slotKey)` | `EquipmentSlot\|null` | |
| `.getAllSlots()` | `Object` | |

---

## Display Layer

### HandDisplayManager (`src/game/display/HandDisplayManager.js`)

Renders hand cards with drag-and-drop.

| Method | Returns | Description |
|--------|---------|-------------|
| `.displayHand(hand, playArea, canPlayCard)` | `void` | Full redraw |
| `.clearDisplay()` | `void` | Destroy all elements |
| `.getCardElements()` | `GameObject[]` | Current visual elements |
| `.removeCardElement(el)` | `void` | Remove from tracked list |
| `.isCardPlayed(card)` | `boolean` | Stub – overwritten by GameScene |

**Drag flow:**
1. `dragstart` → scale up, raise depth
2. `drag` → `DragHelper.moveCardDuringDrag()`
3. `dragend` → `_handleDragEnd()` dispatches to:
   - `_handleEquipmentDrop()` → emits `HAND_CARD_EQUIP` or `HAND_CARD_UNPLAY`
   - `_handleNormalDrop()` → emits `HAND_CARD_PLAY` or `HAND_CARD_UNPLAY`

---

### CharacterDisplayManager (`src/game/display/CharacterDisplayManager.js`)

Renders the character panel and equipment slots.

| Method | Returns | Description |
|--------|---------|-------------|
| `.createCharacterDisplay()` | `void` | Build full panel |
| `.updateAllSlots()` | `void` | Refresh every slot |
| `.updateSlotDisplay(slotKey)` | `void` | Refresh one slot |

**Emits:** `CHARACTER_SLOT_CLICK (slotKey)` on occupied slot click.

---

### PlayAreaRenderer (`src/game/display/PlayAreaRenderer.js`)

| Static Method | Returns | Description |
|---------------|---------|-------------|
| `.createPlayArea(scene)` | `Rectangle` | The central play zone |

---

### CardColorScheme (`src/game/display/CardColorScheme.js`)

| Function | Returns | Description |
|----------|---------|-------------|
| `getCardColor(card)` | `number` | Hex colour based on type/subtype |

---

## Animation

### AnimationConfig (`src/game/animation/AnimationConfig.js`)

Frozen config objects: `STACK`, `FADE`, `MOVE`, `DRAG`.

### CardAnimator (`src/game/animation/CardAnimator.js`)

| Method | Returns | Description |
|--------|---------|-------------|
| `.stackCardsWithPhysics(cards, elements, playArea)` | `void` | End-turn stacking anim |
| `.fadeOutCards(elements, cards, equippedCards)` | `void` | Fade & destroy non-equipped |
| `.moveCardTo(rect, x, y, onComplete?)` | `void` | Tween to position |
| `.moveCardToSlot(rect, x, y)` | `void` | Alias for moveCardTo |
| `.setHoverEffect(rect, isHovering)` | `void` | Scale toggle |
| `.onDragStartEffect(rect)` | `void` | Visual feedback |
| `.resetCardScale(rect)` | `void` | Undo drag visuals |

---

## UI

### UIManager (`src/game/ui/UIManager.js`)

| Method | Returns | Description |
|--------|---------|-------------|
| `.createUI(gameState, deck)` | `void` | Build all HUD elements |
| `.updateLevelDisplay(level)` | `void` | |
| `.updatePowerDisplay(power)` | `void` | |
| `.updateDeckDisplay(remaining)` | `void` | |
| `.updateAllDisplays(gameState, deck)` | `void` | Convenience batch |

### ButtonFactory (`src/game/ui/buttons/ButtonFactory.js`)

| Static Method | Returns |
|---------------|---------|
| `.createButton(scene, x, y, w, h, normal, hover, label, onClick)` | `Rectangle` |
| `.createMenuButton(scene, onClick)` | `Rectangle` |
| `.createRestartButton(scene, onClick)` | `Rectangle` |
| `.createDrawCardButton(scene, onClick)` | `Rectangle` |
| `.createEndTurnButton(scene, onClick)` | `Rectangle` |

### ButtonStyles (`src/game/ui/buttons/ButtonStyles.js`)

Exports `ButtonStyles`, `ButtonPositions`, `TextStyles` — pure frozen config.

---

## Utilities / Helpers

### ArrayHelper (`src/game/utils/ArrayHelper.js`)

| Static Method | Signature | Description |
|---------------|-----------|-------------|
| `removeFirst` | `(arr, item) → boolean` | Mutates; removes first occurrence |
| `removeAtIndex` | `(arr, index) → item\|undefined` | Mutates; removes at index |
| `findByProperty` | `(arr, prop, value) → item\|undefined` | First match |
| `uniqueBy` | `(arr, keyFn) → arr` | Deduplicate by key |
| `shuffle` | `(arr) → arr` | Fisher-Yates in-place |
| `drawRandom` | `(arr) → item\|null` | Random draw + remove |

### EventHelper (`src/game/utils/EventHelper.js`)

| Export | Type | Description |
|--------|------|-------------|
| `GameEvents` | `Object` | All event name constants |
| `registerEvents(scene, map, ctx?)` | `function` | Bulk subscribe |
| `unregisterEvents(scene, map, ctx?)` | `function` | Bulk unsubscribe |

### PhaserHelper (`src/game/utils/PhaserHelper.js`)

| Static Method | Signature | Description |
|---------------|-----------|-------------|
| `createRect` | `(scene, x, y, w, h, color, opts?) → Rectangle` | Factory with stroke/depth |
| `createText` | `(scene, x, y, content, style, opts?) → Text` | Factory with center/depth |
| `addHoverEffect` | `(rect, normalColor, hoverColor)` | Colour swap on hover |
| `addScaleHover` | `(obj, hoverScale?)` | Scale on hover (skips if dragging) |
| `makeInteractive` | `(rect, opts?) → Rectangle` | Hand cursor + optional drag |
| `setDepthWithText` | `(obj, depth)` | Sets depth on obj + textElements |

### GeometryHelper (`src/game/utils/GeometryHelper.js`)

| Static Method | Description |
|---------------|-------------|
| `calculateHandCardPosition(index, startX, spacing, baseY)` | `{x,y}` for hand layout |
| `isInPlayArea(x, y, playArea)` | Drop zone check |
| `isInHandArea(y, canvasHeight)` | Drop zone check |
| `isInCharacterArea(x)` | Drop zone check |

### DragHelper (`src/game/utils/DragHelper.js`)

| Static Method | Description |
|---------------|-------------|
| `moveCardDuringDrag(cardRect, pointer)` | Sync card + texts to pointer |
| `returnCardToOriginal(cardRect)` | Snap back to originalX/Y |

---

## Scenes

### MenuScene (`src/game/MenuScene.js`)

Simple title screen. Starts `GameScene` on click.

### GameScene (`src/game/GameScene.js`)

Central orchestrator. See [Architecture Overview](#architecture-overview).

**Lifecycle:**
1. `create()` → init managers → init display → register events → shuffle deck → draw hand → build UI
2. All user interaction flows through events
3. `endTurn()` → stack animation → `_clearTable()` → fade → redraw hand

**Public methods:** `returnToMenu()`, `restartGame()`, `drawNewCard()`, `endTurn()`

---

## React Shell

| File | Purpose |
|------|---------|
| `src/index.jsx` | ReactDOM entry point |
| `src/App.jsx` | Root component, renders `<Game />` |
| `src/components/Game.jsx` | Mounts Phaser.Game into `#phaser-game` div |

React is **only** the bootstrap layer. All game logic lives in the Phaser scene graph.

---

## Quick-Start: Adding a New Card Type

1. Add the type string to `CardType` in [Card.js](../src/game/Card.js).
2. Add a getter (e.g. `get isCurse()`) to the `Card` class.
3. Add card definitions to `CARD_DEFINITIONS` in [Deck.js](../src/game/Deck.js).
4. Add an apply & undo strategy in [GamePlayManager.js](../src/game/managers/GamePlayManager.js).
5. Add a colour entry in [CardColorScheme.js](../src/game/display/CardColorScheme.js).
6. Done – the event system, display, and animation work automatically.

## Quick-Start: Adding a New Event

1. Add a constant to `GameEvents` in [EventHelper.js](../src/game/utils/EventHelper.js).
2. Emit it from the relevant manager/display class.
3. Listen for it in [GameScene.js](../src/game/GameScene.js) `_registerEvents()`.
