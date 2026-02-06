## Project Structure Documentation

This document explains the refactored Munchkin game project structure.

### Overview

The original **GameScene.js** (1000+ lines) has been split into **multiple focused modules** organized by function. This follows best practices for code organization and maintainability.

---

### Directory Structure

```
src/game/
├── GameScene.js              # Main orchestrator (339 lines - was 1000+)
├── Card.js                   # Card data class
├── Character.js              # Character and equipment slots
├── Deck.js                   # Deck management
├── EquipmentSlot.js         # Equipment slot logic
├── Hand.js                   # Hand card management
├── MenuScene.js             # Menu scene
├── Table.js                 # Table/play area logic
│
├── managers/                 # Game logic managers
│   ├── GameStateManager.js      # Player level, power, hand tracking
│   ├── GamePlayManager.js       # Card playing, undoing, effects
│   └── EquipmentManager.js      # Equipment equipping/unequipping
│
├── ui/                       # User interface
│   ├── UIManager.js              # UI creation and updates
│   └── buttons/
│       ├── ButtonFactory.js      # Button creation helper
│       └── ButtonStyles.js       # Button styling & config
│
├── display/                  # Visual rendering
│   ├── PlayAreaRenderer.js       # Play area creation
│   ├── HandDisplayManager.js     # Hand card visual display
│   ├── CharacterDisplayManager.js # Character/equipment UI
│   └── CardColorScheme.js        # Card color definitions
│
├── animation/                # Card animations
│   ├── CardAnimator.js           # Animation orchestration
│   └── AnimationConfig.js        # Animation settings
│
└── utils/                    # Helper utilities
    ├── CardColorManager.js       # Color utilities
    ├── GeometryHelper.js         # Bounds checking, positioning
    └── DragHelper.js             # Drag/drop utilities
```

---

### Module Descriptions

#### **GameScene.js** (Main Orchestrator)
- **Purpose**: Central scene that orchestrates all game components
- **Responsibilities**:
  - Initialize all managers and displays
  - Delegate UI callbacks
  - Manage turn flow
  - Coordinate between different systems
- **Size**: ~339 lines (down from 1000+)
- **Key Methods**:
  - `create()` - Setup all game systems
  - `drawNewCard()` - Draw card from deck
  - `endTurn()` - Process turn end
  - `returnToMenu()`, `restartGame()` - Game state management

#### **managers/** - Game Logic
- **GameStateManager.js**
  - Tracks player level, power, hand, played cards
  - Pure state management (no UI logic)
  
- **GamePlayManager.js**
  - Handles card playing and undoing
  - Applies card effects (monsters, treasures, spells)
  - Manages turn flow
  
- **EquipmentManager.js**
  - Equips/unequips cards to character
  - Checks for conflicts (two-handed weapons)
  - Tracks equipped items

#### **ui/** - User Interface
- **UIManager.js**
  - Creates stat displays (level, power, deck counter)
  - Creates buttons (Menu, Restart, Draw, End Turn)
  - Updates all UI elements
  
- **buttons/ButtonFactory.js**
  - Factory pattern for button creation
  - Consistent hover effects and styling
  
- **buttons/ButtonStyles.js**
  - Centralized button configuration
  - Colors, sizes, positions, labels

#### **display/** - Visual Rendering
- **PlayAreaRenderer.js**
  - Creates the central play area where cards are dragged
  - Returns bounds for collision detection
  
- **HandDisplayManager.js**
  - Renders cards in player's hand at bottom
  - Sets up drag and drop interactions
  - Manages hand card elements
  
- **CharacterDisplayManager.js**
  - Renders character and equipment slots
  - Updates slot displays when items equip/unequip
  - Handles slot click events
  
- **CardColorScheme.js**
  - Color definitions for all card types/subtypes
  - Helper function to get card colors

#### **animation/** - Card Effects
- **CardAnimator.js**
  - Handles card stacking with rotation
  - Card fade out animations
  - Card movement animations
  - Hover and drag effects
  
- **AnimationConfig.js**
  - Centralized animation settings
  - Durations, eases, scales, delays

#### **utils/** - Helpers
- **CardColorManager.js**
  - Gets colors for cards
  - Type and subtype color lookups
  
- **GeometryHelper.js**
  - Checks if point is in play area
  - Detects hand area, character area
  - Calculates card positions
  
- **DragHelper.js**
  - Common drag operations
  - Return card to original position
  - Update card during drag
  - Scale effects

---

### Data Flow

#### Typical Card Playing Flow:
```
HandDisplay (user drags card)
  ↓
GameScene._playCard()
  ↓
GamePlayManager.playCard()
  ├── GameStateManager.removeCardFromHand()
  ├── GameStateManager.addPlayedCard()
  └── Apply card effects
  ↓
Update displays (UI, Hand, Board)
```

#### Equipment Flow:
```
HandDisplay (user drags to character)
  ↓
GameScene._tryEquipCard()
  ↓
EquipmentManager.tryEquipCard()
  ├── Character.tryEquip()
  └── Check for conflicts
  ↓
Update displays (Character slots, Power UI)
```

---

### Refactoring Benefits

1. **Reduced Complexity**: GameScene reduced from 1000+ to 339 lines
2. **Single Responsibility**: Each module has one clear purpose
3. **Reusability**: Managers can be tested independently
4. **Maintainability**: Easier to find and fix bugs
5. **Scalability**: Easy to add new card types or features
6. **Testability**: Managers have no Phaser dependencies (except GamePlayManager)

---

### Migration Notes

- **State Management**: Use `GameStateManager` instead of scene properties
- **Card Effects**: Add new effects in `GamePlayManager._applyCardEffect()`
- **Button Styling**: Modify `ButtonStyles.js` instead of button creation code
- **Animation Tuning**: Adjust `AnimationConfig.js` instead of inline values
- **Color Schemes**: Update `CardColorScheme.js` for new card types

---

### Example: Adding a New Card Type

1. Add new effect in `GamePlayManager._applyCardEffect()`
2. Add color in `CardColorScheme.js`
3. Undo effect in `GamePlayManager._undoCardEffect()`
4. Done! No other changes needed.

---

### Performance Considerations

- **Managers**: Lightweight, pure JavaScript (no Phaser rendering)
- **Animators**: Only run when cards are being animated
- **Displays**: Created once during `create()`, updated on changes
- **No Memory Leaks**: All elements properly destroyed on scene transitions
