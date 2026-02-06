# Project Architecture Diagram

## Complete File Structure

```
Munchkin_demo/
├── src/
│   ├── App.css
│   ├── App.jsx
│   ├── index.jsx
│   ├── components/
│   │   └── Game.jsx
│   │
│   └── game/
│       ├── ===== CORE FILES (unchanged) =====
│       ├── Card.js                  # Card data class
│       ├── Character.js             # Character & slots
│       ├── Deck.js                  # Deck management
│       ├── EquipmentSlot.js         # Slot logic
│       ├── Hand.js                  # Hand management
│       ├── MenuScene.js             # Menu scene
│       ├── Table.js                 # Table logic
│       │
│       ├── ===== MAIN ORCHESTRATOR (REFACTORED) =====
│       ├── GameScene.js             # Main scene (339 lines, was 1000+)
│       │
│       ├── ===== MANAGERS FOLDER =====
│       ├── managers/
│       │   ├── GameStateManager.js        # State tracking (level, power, hand)
│       │   ├── GamePlayManager.js         # Card playing & effects
│       │   └── EquipmentManager.js        # Equipment logic
│       │
│       ├── ===== UI FOLDER =====
│       ├── ui/
│       │   ├── UIManager.js              # UI creation & updates
│       │   └── buttons/
│       │       ├── ButtonFactory.js      # Button creation
│       │       └── ButtonStyles.js       # Button config
│       │
│       ├── ===== DISPLAY FOLDER =====
│       ├── display/
│       │   ├── PlayAreaRenderer.js       # Play area rendering
│       │   ├── HandDisplayManager.js     # Hand card display
│       │   ├── CharacterDisplayManager.js # Character UI
│       │   └── CardColorScheme.js        # Color definitions
│       │
│       ├── ===== ANIMATION FOLDER =====
│       ├── animation/
│       │   ├── CardAnimator.js           # Animation logic
│       │   └── AnimationConfig.js        # Animation settings
│       │
│       ├── ===== UTILS FOLDER =====
│       ├── utils/
│       │   ├── CardColorManager.js       # Color utilities
│       │   ├── GeometryHelper.js         # Positioning helpers
│       │   └── DragHelper.js             # Drag/drop utilities
│       │
│       ├── ===== DOCUMENTATION =====
│       ├── PROJECT_STRUCTURE.md          # Detailed structure docs
│       └── (other config files)
│
├── REFACTORING_SUMMARY.md    # This refactoring overview
├── package.json
├── vite.config.js
├── game.js
└── index.html
```

---

## Dependency Graph

```
GameScene (Main Orchestrator)
    ├──→ GameStateManager         (pure state)
    ├──→ GamePlayManager          (game logic)
    │   └──→ GameStateManager
    │   └──→ Character
    ├──→ EquipmentManager         (equipment logic)
    │   └──→ Character
    ├──→ UIManager                (UI creation)
    │   └──→ ButtonFactory
    │   └──→ ButtonStyles
    ├──→ CardAnimator             (animations)
    │   └──→ AnimationConfig
    ├──→ HandDisplayManager       (hand display)
    │   ├──→ CardColorScheme
    │   ├──→ GeometryHelper
    │   └──→ DragHelper
    ├──→ CharacterDisplayManager  (character UI)
    │   └──→ CardColorScheme
    ├──→ PlayAreaRenderer         (play area UI)
    └──→ Deck, Hand, Table, Character (existing classes)

Legend:
  GameScene    = Central orchestrator
  Managers     = Pure logic, reusable
  Display      = Rendering & UI
  Animation    = Visual effects
  Utils        = Helper functions
```

---

## Data Flow: Playing a Card

```
User drags card in hand
         ↓
HandDisplayManager detects dragend
         ↓
Calls GameScene._playCard()
         ↓
GamePlayManager.playCard()
  ├── GameStateManager.removeCardFromHand()
  ├── GameStateManager.addPlayedCard()
  └── Apply card effects
         ↓
Update displays:
  ├── Update HandDisplayManager (redraw hand)
  ├── Update UIManager (update level/power)
  ├── Move card elements to playedCardElements
  └── Update Table reference
         ↓
Card is now "played"
```

---

## Data Flow: Equipping Equipment

```
User drags equipment to character area
         ↓
HandDisplayManager detects dragend
         ↓
Calls GameScene._tryEquipCard()
         ↓
EquipmentManager.tryEquipCard()
  └── Character.tryEquip() → checks conflicts
         ↓
IF successful:
  ├── Increase power in GameStateManager
  ├── Update UIManager (power display)
  ├── Update CharacterDisplayManager (slot visual)
  └── Animate card to slot

IF failed:
  └── Show error, card stays in place
```

---

## Data Flow: Ending Turn

```
User clicks "END TURN"
         ↓
GameScene.endTurn()
         ↓
CardAnimator.stackCardsWithPhysics()
  (animates all played cards to center)
         ↓
After 2s delay:
  ├── CardAnimator.fadeOutCards()
  ├── GamePlayManager.clearPlayedCardsExceptEquipped()
  ├── Update UIManager displays
  ├── Update CharacterDisplayManager slots
  ├── Filter playedCardElements (keep equipped only)
  └── Redraw hand with HandDisplayManager
         ↓
Turn complete!
```

---

## Module Responsibilities

### Core Classes (Existing)
| Class | Purpose | Size |
|-------|---------|------|
| Card.js | Card data object | Small |
| Character.js | Character & equipment slots | Medium |
| Deck.js | Card deck management | Small |
| EquipmentSlot.js | Individual equipment slot | Small |
| Hand.js | Hand tracking | Small |
| Table.js | Play area table | Small |

### GameScene (Refactored - Main Orchestrator)
| Responsibility | Method | Delegates To |
|---|---|---|
| Initialization | create() | All managers |
| Game state | returnToMenu(), restartGame() | GameStateManager |
| Card drawing | drawNewCard() | Deck, HandDisplay |
| Card playing | _playCard() | GamePlayManager, HandDisplay |
| Turn management | endTurn() | CardAnimator, GamePlayManager |
| Equipment | _tryEquipCard() | EquipmentManager, CharacterDisplay |

### Managers (Game Logic - Reusable)
| Class | Purpose | Methods |
|-------|---------|---------|
| GameStateManager | Track level, power, hand | +/- cards, +/- stats |
| GamePlayManager | Game rules & effects | playCard(), undoCard() |
| EquipmentManager | Equipment logic | tryEquipCard(), unequip() |

### UI (User Interface)
| Class | Purpose | Methods |
|-------|---------|---------|
| UIManager | Create UI elements | createUI(), update*Display() |
| ButtonFactory | Create buttons | createButton(), create*Button() |
| ButtonStyles | Button configuration | Constants for styling |

### Display (Visual Rendering)
| Class | Purpose | Methods |
|-------|---------|---------|
| PlayAreaRenderer | Play area visuals | createPlayArea() |
| HandDisplayManager | Hand card rendering | displayHand(), clearDisplay() |
| CharacterDisplayManager | Character UI | createCharacterDisplay(), updateSlots() |
| CardColorScheme | Card colors | getCardColor() |

### Animation (Visual Effects)
| Class | Purpose | Methods |
|-------|---------|---------|
| CardAnimator | Card animations | stackCards(), fadeOut(), moveCard() |
| AnimationConfig | Animation settings | Constants (DURATION, EASE, etc.) |

### Utils (Helpers)
| Class | Purpose | Methods |
|-------|---------|---------|
| CardColorManager | Color utilities | getCardColor(), getColorByType() |
| GeometryHelper | Position & bounds | isInPlayArea(), isInHandArea() |
| DragHelper | Drag utilities | setupDrag(), returnToOriginal() |

---

## Code Metrics

### Before Refactoring
```
GameScene.js:  1,000+ lines
Files:         8 (monolithic)
Organization:  Flat
Testability:   Difficult
Maintainability: Low
```

### After Refactoring
```
GameScene.js:  339 lines (66% reduction!)
Total Files:   24 (organized)
Organization:  Hierarchical folders
Testability:   Easy
Maintainability: High
```

---

## How to Navigate the Code

1. **Start Here**: `GameScene.js` - See the overall flow
2. **Game Logic**: `/managers` - Understand the rules
3. **Visual Look**: `/display` - See how things are rendered
4. **Interactions**: `/ui` - See button/UI behavior
5. **Polish**: `/animation` - See visual effects
6. **Helpers**: `/utils` - Understand utility functions

---

## Quick Reference

### Most Edited Files
- **Game Rules**: `managers/GamePlayManager.js`
- **Button Behavior**: `ui/UIManager.js`
- **Animation Speed**: `animation/AnimationConfig.js`
- **Card Colors**: `display/CardColorScheme.js`
- **Equipment Logic**: `managers/EquipmentManager.js`

### Most Reusable Code
- `ui/buttons/ButtonFactory.js` - Can be used in menus, dialogs
- `utils/GeometryHelper.js` - Generic position checking
- `managers/GameStateManager.js` - Any game using levels/power
- `animation/CardAnimator.js` - Any card game animation

### Low-Touch Code
- `display/PlayAreaRenderer.js` - Static area creation
- `utils/CardColorManager.js` - Standard color lookup
- `animation/AnimationConfig.js` - Just numbers, no logic

