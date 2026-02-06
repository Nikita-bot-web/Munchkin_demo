# Getting Started with the Refactored Munchkin Game

This guide helps new developers understand and work with the refactored codebase.

---

## 🚀 Quick Overview

The Munchkin game has been refactored from a **1,000+ line monolithic file** into a **clean, modular architecture** with 14 focused files organized into 6 logical folders.

**Main Improvement**: GameScene.js reduced from 1,000+ lines → 339 lines

---

## 📂 Folder Structure at a Glance

```
src/game/
├── GameScene.js           ← Main orchestrator (START HERE)
├── managers/              ← Game logic & rules
├── ui/                    ← Buttons & displays
├── display/               ← Rendering
├── animation/             ← Visual effects
└── utils/                 ← Helper functions
```

---

## 🎯 Where to Make Changes

### "I want to change a button"
📁 **→ `ui/buttons/ButtonStyles.js`**
```javascript
// Change button sizes, colors, positions here
export const ButtonStyles = {
    RESTART: { width: 80, height: 40, ... }
}
```

### "I want to add a new card type"
📁 **→ `display/CardColorScheme.js` + `managers/GamePlayManager.js`**
```javascript
// 1. Add color in CardColorScheme.js
CardColorScheme.type['curse'] = 0xff00ff;

// 2. Add effect in GamePlayManager.js
if (card.type === 'curse') {
    this.gameState.decreasePower(card.power);
}
```

### "I want to change animation speed"
📁 **→ `animation/AnimationConfig.js`**
```javascript
export const AnimationConfig = {
    STACK: {
        DURATION: 800,  // ← Change this number
        EASE: 'Power2.easeInOut',
    }
}
```

### "I want to understand the flow"
📁 **→ Open `GameScene.js` and read the `create()` method**
```javascript
// See how everything is initialized:
create() {
    // Managers
    this.gameState = new GameStateManager();
    this.gamePlay = new GamePlayManager(...);
    
    // Displays
    this.handDisplay = new HandDisplayManager(this);
    this.characterDisplay = new CharacterDisplayManager(...);
    
    // UI
    this.uiManager = new UIManager(this);
}
```

### "I want to fix a bug with card playing"
📁 **→ `managers/GamePlayManager.js`**
```javascript
playCard(card, handIndex) {
    this.gameState.removeCardFromHand(handIndex);
    this.gameState.addPlayedCard(card);
    this._applyCardEffect(card);  // ← Likely fix location
}
```

### "I want to add equipment restrictions"
📁 **→ `managers/EquipmentManager.js`**
```javascript
tryEquipCard(card) {
    // Add your restriction checks here
    if (/* some condition */) {
        return null;  // Cannot equip
    }
    return this.character.tryEquip(card);
}
```

---

## 📊 Understanding the Data Flow

### When Player Draws a Card
```
Click Draw Button
    ↓
GameScene.drawNewCard()
    ↓
Deck.drawCard() → Get card from deck
    ↓
GameStateManager.addCardToHand(card) → Add to state
    ↓
HandDisplayManager._displayHand() → Show card visually
    ↓
Card appears in hand ✓
```

### When Player Plays a Card
```
Drag card to play area
    ↓
HandDisplayManager detects dragend
    ↓
GameScene._playCard(card)
    ↓
GamePlayManager.playCard(card)
  - Remove from hand state
  - Add to played state
  - Apply effects (+ power for monsters, etc.)
    ↓
Update all displays:
  - HandDisplayManager (redraw hand)
  - UIManager (update power display)
  - Visual elements moved to table
    ↓
Card is played ✓
```

### When Player Equips Equipment
```
Drag equipment to character
    ↓
HandDisplayManager detects dragend in character area
    ↓
GameScene._tryEquipCard(card)
    ↓
EquipmentManager.tryEquipCard(card)
    ↓
Character.tryEquip(card) → Check for conflicts
    ↓
IF OK:
  - GameStateManager.increasePower()
  - CharacterDisplayManager.updateSlotDisplay()
  - Animate card to slot
    ✓
IF ERROR:
  - Show alert
  - Card stays in hand
```

---

## 🔑 Key Classes to Know

### GameStateManager
**Purpose**: Holds the current game state (read-only data)
```javascript
gameState.playerLevel      // Current level
gameState.playerPower      // Current power total
gameState.playerHand       // Array of cards in hand
gameState.playedCards      // Array of played cards

// Update state
gameState.increaseLevel()  // +1 level
gameState.increasePower(5) // +5 power
gameState.addCardToHand(card)
```

### GamePlayManager
**Purpose**: Implements game rules and logic
```javascript
gamePlay.playCard(card, index)        // Play a card
gamePlay.undoPlayCard(card)           // Undo playing
gamePlay.clearPlayedCardsExceptEquipped() // End turn
```

### EquipmentManager
**Purpose**: Handles equipment interactions
```javascript
equipment.tryEquipCard(card)         // Try to equip
equipment.unequipFromSlot(slotKey)   // Remove equipment
equipment.getEquippedCards()         // Get equipped items
equipment.getEquipmentPower()        // Get total equipment power
```

### HandDisplayManager
**Purpose**: Shows cards visually and handles drag/drop
```javascript
handDisplay.displayHand(cards, playArea, callbacks...)
handDisplay.clearDisplay()
handDisplay.getCardElements()
```

### CharacterDisplayManager
**Purpose**: Shows character and equipment slots
```javascript
characterDisplay.createCharacterDisplay(callback)
characterDisplay.updateSlotDisplay(slotKey)
characterDisplay.updateAllSlots()
```

### CardAnimator
**Purpose**: Handles all card animations
```javascript
animator.stackCardsWithPhysics(cards, elements, playArea)
animator.fadeOutCards(elements, cardsToRemove, equipped)
animator.moveCardTo(card, x, y)
```

---

## 💡 Common Tasks

### Task 1: Add a "Heal" Spell Effect
**Files to edit**: `managers/GamePlayManager.js`

```javascript
// In _applyCardEffect method:
} else if (card.type === 'spell') {
    if (card.name === 'Heal') {
        this.gameState.increaseLevel(2);  // Heal gives +2 levels
    }
}

// In _undoCardEffect method:
} else if (card.type === 'spell') {
    if (card.name === 'Heal') {
        this.gameState.decreaseLevel(2);  // Undo the heal
    }
}
```

### Task 2: Change Card Hand Limit
**Files to edit**: `GameScene.js`

```javascript
// In drawNewCard method:
drawNewCard() {
    if (this.gameState.getHandSize() >= 15) {  // ← Change from 10
        alert('Hand full! Max 15 cards');
        return;
    }
    // ...
}
```

### Task 3: Add New Equipment Slot
**Files to edit**: 
1. `Character.js` (if needed)
2. `display/CharacterDisplayManager.js`

```javascript
// In createCharacterDisplay method, add to slotData:
const slotData = [
    // ... existing slots ...
    { key: 'ring', label: 'Ring', y: charY + 180 },  // ← NEW
];
```

### Task 4: Make Animations Faster
**Files to edit**: `animation/AnimationConfig.js`

```javascript
export const AnimationConfig = {
    STACK: {
        DURATION: 400,  // ← Changed from 800
        EASE: 'Power2.easeInOut',
    },
    // ...
}
```

### Task 5: Change Button Appearance
**Files to edit**: `ui/buttons/ButtonStyles.js`

```javascript
export const ButtonStyles = {
    RESTART: {
        width: 120,              // ← Make wider
        height: 50,              // ← Make taller
        normalColor: 0x00aa00,
        hoverColor: 0x00ff00,
        // ...
    }
}
```

---

## 🐛 Debugging Tips

### "Card won't play"
→ Check `GamePlayManager.canPlayToPlayArea()` and `_applyCardEffect()`

### "Button doesn't work"
→ Check `ui/buttons/ButtonFactory.js` - callback not assigned

### "Animation stutters"
→ Check `animation/AnimationConfig.js` - DURATION might be too short

### "Equipment can't be equipped"
→ Check `managers/EquipmentManager.js` → `Character.tryEquip()` for conflicts

### "Power isn't updating"
→ Check `GameScene._playCard()` → Make sure `GamePlayManager._applyCardEffect()` runs

### "Hand displays incorrectly"
→ Check `display/HandDisplayManager.js` → `displayHand()` method

---

## ✅ Testing Checklist

After making changes, test these scenarios:

- [ ] Draw a card → appears in hand
- [ ] Play a monster card → power increases
- [ ] Play a treasure card → level increases
- [ ] Equip equipment → slot shows item
- [ ] Unequip equipment → slot becomes empty
- [ ] End turn → cards stack and fade
- [ ] Restart game → everything resets
- [ ] Return to menu → state clears

---

## 📚 Reading Order

1. **Start**: `GameScene.js` (339 lines - doable!)
2. **Logic**: `managers/GamePlayManager.js` (game rules)
3. **Display**: `display/HandDisplayManager.js` (visual rendering)
4. **Details**: `animation/CardAnimator.js` or `managers/EquipmentManager.js`
5. **Utilities**: `utils/GeometryHelper.js` or `display/CardColorScheme.js`

---

## 🎓 Learning Path

### Beginner Level
- [x] Understand folder structure
- [x] Read GameScene.js
- [x] Change button colors in ButtonStyles.js

### Intermediate Level
- [x] Add a new card type (color + effect)
- [x] Adjust animation speeds
- [x] Change hand size limit

### Advanced Level
- [x] Implement new equipment restrictions
- [x] Add new card effects with conditions
- [x] Create new animation sequence

---

## 🚨 Common Mistakes

### ❌ Mistake 1: Editing GameScene directly instead of using managers
```javascript
// ❌ DON'T DO THIS in GameScene
this.playerPower += 5;

// ✅ DO THIS instead
this.gameState.increasePower(5);
```

### ❌ Mistake 2: Forgetting to update UI after state changes
```javascript
// ❌ Forgot to update display
this.gameState.increaseLevel();

// ✅ Update display too
this.gameState.increaseLevel();
this.uiManager.updateLevelDisplay(this.gameState.playerLevel);
```

### ❌ Mistake 3: Changing buttons in ButtonFactory instead of ButtonStyles
```javascript
// ❌ WRONG - Hard-coded in factory
export class ButtonFactory {
    static createButton(..., 80, 40, ...) // Width, height hard-coded
}

// ✅ RIGHT - Defined in styles
export const ButtonStyles = {
    RESTART: { width: 80, height: 40 }
}
```

### ❌ Mistake 4: Modifying animation inside CardAnimator instead of config
```javascript
// ❌ WRONG
this.tweens.add({ duration: 800 });

// ✅ RIGHT
const config = AnimationConfig.STACK;
this.tweens.add({ duration: config.DURATION });
```

---

## 📞 Getting Help

### If you're confused about...
- **How game state works** → Read `GameStateManager.js`
- **How cards get played** → Read `GamePlayManager.js`
- **How things look** → Read `display/` files
- **How animations work** → Read `animation/` files
- **How drag/drop works** → Read `utils/DragHelper.js`

### If something breaks...
1. Check the browser console for errors
2. Find the file responsible (see "Where to Make Changes" above)
3. Look at similar code in that file
4. Make your change
5. Test all 8 scenarios in "Testing Checklist"

---

## 🎉 You're Ready!

You now understand the refactored codebase. Pick a task, make a change, and test it.

Good luck! 🚀
