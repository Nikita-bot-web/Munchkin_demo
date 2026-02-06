# Event System Documentation

## Overview

The Munchkin Demo game now uses **Phaser's Event System** instead of callback chains. This provides:

- ✅ Loose coupling between components
- ✅ Easier testing and debugging
- ✅ Clear event flow visibility
- ✅ Self-documenting code
- ✅ Phaser best practices

All events are emitted through `scene.events` and listened to in `GameScene.create()`.

---

## Event Catalog

### UI Manager Events
Emitted by `UIManager` when buttons are clicked or keyboard shortcuts are triggered.

#### `uiMenuClicked`
**Emitted by**: UIManager (Menu button or ESC key)  
**Handled by**: GameScene  
**Action**: Return to main menu  
**Parameters**: None

```javascript
this.events.on('uiMenuClicked', () => this.returnToMenu());
```

#### `uiRestartClicked`
**Emitted by**: UIManager (Restart button)  
**Handled by**: GameScene  
**Action**: Reset game and start over  
**Parameters**: None

```javascript
this.events.on('uiRestartClicked', () => this.restartGame());
```

#### `uiDrawCardClicked`
**Emitted by**: UIManager (Draw Card button)  
**Handled by**: GameScene  
**Action**: Draw a new card from the deck  
**Parameters**: None

```javascript
this.events.on('uiDrawCardClicked', () => this.drawNewCard());
```

#### `uiEndTurnClicked`
**Emitted by**: UIManager (End Turn button)  
**Handled by**: GameScene  
**Action**: End the current turn  
**Parameters**: None

```javascript
this.events.on('uiEndTurnClicked', () => this.endTurn());
```

---

### Hand Display Events
Emitted by `HandDisplayManager` when cards are interacted with.

#### `handDisplay:cardPlayRequested`
**Emitted by**: HandDisplayManager (card dragged to play area)  
**Handled by**: GameScene._playCard()  
**Action**: Play a card from hand to play area  
**Parameters**: 
- `card` (Card): The card being played
- `index` (number): Index of card in hand

```javascript
this.events.on('handDisplay:cardPlayRequested', this._playCard, this);

_playCard(card, index) {
    this.gamePlay.playCard(card, index);
    // ... animation and UI updates
}
```

#### `handDisplay:cardUnplayRequested`
**Emitted by**: HandDisplayManager (card dragged back to hand)  
**Handled by**: GameScene._undoPlayCard()  
**Action**: Unplay a card (return from play area to hand)  
**Parameters**: 
- `card` (Card): The card being unplayed

```javascript
this.events.on('handDisplay:cardUnplayRequested', this._undoPlayCard, this);

_undoPlayCard(card) {
    this.gamePlay.undoPlayCard(card);
    // ... equipment unequipping, power adjustments
}
```

#### `handDisplay:cardEquipRequested`
**Emitted by**: HandDisplayManager (equipment card dragged to character)  
**Handled by**: GameScene._tryEquipCard()  
**Action**: Attempt to equip an equipment card  
**Parameters**: 
- `card` (Card): The equipment card
- `cardRect` (Rectangle): Visual element of the card
- `pointer` (Pointer): Mouse pointer data

```javascript
this.events.on('handDisplay:cardEquipRequested', this._tryEquipCard, this);

_tryEquipCard(card, cardRect, pointer) {
    const equipmentSlot = this.equipment.tryEquipCard(card);
    // ... animation and power adjustments
}
```

---

### Character Display Events
Emitted by `CharacterDisplayManager` when equipment slots are interacted with.

#### `characterDisplay:slotClicked`
**Emitted by**: CharacterDisplayManager (click on occupied equipment slot)  
**Handled by**: GameScene._unequipFromSlot()  
**Action**: Unequip a card from an equipment slot  
**Parameters**: 
- `slotKey` (string): Equipment slot key (e.g., 'leftHand', 'rightHand', 'armor', 'footwear')

```javascript
this.events.on('characterDisplay:slotClicked', this._unequipFromSlot, this);

_unequipFromSlot(slotKey) {
    const card = this.equipment.unequipFromSlot(slotKey);
    // ... power adjustments and display updates
}
```

---

### Animation Events
Emitted by `CardAnimator` when animations complete.

#### `animation:stackingCompleted`
**Emitted by**: CardAnimator.stackCardsWithPhysics()  
**Handled by**: (Future use - card stacking animation complete)  
**Action**: Fired when all cards finish stacking animation  
**Parameters**: None

```javascript
// Set up listener in GameScene if needed
this.events.on('animation:stackingCompleted', () => {
    console.log('Cards finished stacking');
});
```

#### `animation:fadeCompleted`
**Emitted by**: CardAnimator.fadeOutCards()  
**Handled by**: (Future use - card fade animation complete)  
**Action**: Fired when fade-out animation completes  
**Parameters**: None

```javascript
// Set up listener in GameScene if needed
this.events.on('animation:fadeCompleted', () => {
    console.log('Cards finished fading');
});
```

#### `animation:moveCompleted`
**Emitted by**: CardAnimator.moveCardTo()  
**Handled by**: (Future use)  
**Action**: Fired when card finishes moving  
**Parameters**: 
- `cardRect` (Rectangle): The card that was moved

```javascript
// Set up listener in GameScene if needed
this.events.on('animation:moveCompleted', (cardRect) => {
    console.log('Card finished moving');
});
```

---

## Event Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    GAME SCENE (Central Hub)                  │
│                                                              │
│  - Creates all managers                                     │
│  - Listens to all events                                    │
│  - Coordinates game logic                                   │
└─────────────────────────────────────────────────────────────┘
        ↑          ↑              ↑              ↑
        │          │              │              │
        │ emit     │ emit         │ emit         │ emit
        │          │              │              │
┌───────┴────┐ ┌──┴────────┐ ┌───┴──────────┐ ┌┴──────────────┐
│ UIManager  │ │ Hand      │ │ Character   │ │ CardAnimator │
│            │ │ Display   │ │ Display     │ │              │
│ - Menu     │ │ Manager   │ │ Manager     │ │ - Stacking   │
│ - Restart  │ │           │ │             │ │ - Fading     │
│ - Draw     │ │ - Play    │ │ - Unequip   │ │ - Moving     │
│ - End Turn │ │ - Unplay  │ │   Slot      │ │              │
│            │ │ - Equip   │ │             │ │              │
└────────────┘ └───────────┘ └─────────────┘ └──────────────┘
```

---

## Usage Patterns

### 1. Listening to Events (in GameScene.create())

```javascript
// Simple event listener
this.events.on('uiMenuClicked', () => this.returnToMenu());

// Event listener with parameters
this.events.on('handDisplay:cardPlayRequested', this._playCard, this);

// Event listener with context binding
this.events.on('characterDisplay:slotClicked', (slotKey) => {
    this._unequipFromSlot(slotKey);
});
```

### 2. Emitting Events (in Managers)

```javascript
// From UIManager
ButtonFactory.createMenuButton(this.scene, () => {
    this.scene.events.emit('uiMenuClicked');
});

// From HandDisplayManager
this.scene.events.emit('handDisplay:cardPlayRequested', card, index);

// From CharacterDisplayManager
this.scene.events.emit('characterDisplay:slotClicked', slotKey);
```

### 3. Removing Event Listeners (for cleanup)

```javascript
// Remove specific listener
this.events.off('uiMenuClicked', this.returnToMenu);

// Remove all listeners for an event
this.events.off('uiMenuClicked');

// Remove all listeners (be careful!)
this.events.removeAllListeners();
```

---

## Debugging Events

### Enable Event Logging

Add this to `GameScene.create()` to log all events:

```javascript
// Log all scene events
this.events.on('uiMenuClicked', () => console.log('Event: uiMenuClicked'));
this.events.on('uiRestartClicked', () => console.log('Event: uiRestartClicked'));
this.events.on('uiDrawCardClicked', () => console.log('Event: uiDrawCardClicked'));
this.events.on('uiEndTurnClicked', () => console.log('Event: uiEndTurnClicked'));
this.events.on('handDisplay:cardPlayRequested', (card) => 
    console.log('Event: cardPlayRequested', card.name)
);
this.events.on('handDisplay:cardUnplayRequested', (card) => 
    console.log('Event: cardUnplayRequested', card.name)
);
this.events.on('handDisplay:cardEquipRequested', (card) => 
    console.log('Event: cardEquipRequested', card.name)
);
this.events.on('characterDisplay:slotClicked', (slotKey) => 
    console.log('Event: slotClicked', slotKey)
);
```

---

## Migration from Callbacks

### Before (Callback Hell)

```javascript
// GameScene.create()
this.handDisplay.displayHand(
    hand,
    playArea,
    (card, index) => this._playCard(card, index),      // onPlayCard
    (card) => this._undoPlayCard(card),                 // onUndoPlayCard
    (card, rect, ptr) => this._tryEquipCard(card, rect, ptr),  // onTryEquipCard
    (card) => this.gamePlay.canPlayToPlayArea(card)     // canPlayCard check
);

// HandDisplayManager - passing callbacks everywhere
displayHand(hand, playArea, onPlayCard, onUndoPlayCard, onTryEquipCard, canPlayCard) {
    // ... 6 parameters passed around
    cardRect.on('dragend', (pointer) => {
        if (condition) {
            onPlayCard(card, index);  // Called directly
        }
    });
}
```

### After (Event-Driven)

```javascript
// GameScene.create()
this.handDisplay.displayHand(
    hand,
    playArea,
    (card) => this.gamePlay.canPlayToPlayArea(card)     // Only logic check
);

// Listen to events
this.events.on('handDisplay:cardPlayRequested', this._playCard, this);
this.events.on('handDisplay:cardUnplayRequested', this._undoPlayCard, this);
this.events.on('handDisplay:cardEquipRequested', this._tryEquipCard, this);

// HandDisplayManager - clean interface
displayHand(hand, playArea, canPlayCard) {
    // ... only 3 parameters
    cardRect.on('dragend', (pointer) => {
        if (condition) {
            this.scene.events.emit('handDisplay:cardPlayRequested', card, index);
        }
    });
}
```

---

## Best Practices

✅ **DO**:
- Use descriptive event names with namespacing (e.g., `handDisplay:cardPlayRequested`)
- Always include parameters needed by listeners
- Set up listeners in `GameScene.create()`
- Use `context` parameter for binding (`this`)
- Clean up listeners if removing components

❌ **DON'T**:
- Emit events from GameScene (it's the central hub, not a sender)
- Create circular event dependencies
- Use events to return values (use return values instead)
- Pass entire objects if only specific properties are needed
- Forget to include `this` context when using arrow functions

---

## Future Enhancements

Potential events to add:

```javascript
// Game state events
'gameState:levelChanged'    // When player level changes
'gameState:powerChanged'    // When player power changes
'gameState:handChanged'     // When hand is modified

// Equipment events
'equipment:cardEquipped'    // When card is equipped
'equipment:cardUnequipped'  // When card is unequipped
'equipment:slotUpdated'     // When slot display needs update

// Deck events
'deck:cardDrawn'           // When card drawn from deck
'deck:empty'               // When deck runs out

// Game flow events
'game:turnEnded'           // When turn ends
'game:gameOver'            // When game ends
'game:restarted'           // When game restarts
```
