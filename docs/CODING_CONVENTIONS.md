# Coding Conventions

> Rules followed throughout the codebase. Reference this when writing new code
> or reviewing pull requests.

## 1. No Nested If/Else

Every method uses **guard clauses** (early return) instead of deep nesting.

```js
// ✅ Good
tryEquip(card) {
    if (card.type !== 'equipment') return null;
    const info = resolveEquipRoute(card.subtype);
    if (!info) return null;
    return this[EQUIP_ROUTES[info.route]](card, info.slot);
}

// ❌ Bad
tryEquip(card) {
    if (card.type === 'equipment') {
        if (getSlotsRequired(card.subtype) === 2) {
            // ...
        } else {
            // ...
        }
    }
}
```

## 2. Strategy / Lookup Maps Over Switch

When dispatching by type, use a frozen object map:

```js
const STRATEGIES = {
    [CardType.MONSTER]:   (gs, card) => gs.increaseLevel(1),
    [CardType.TREASURE]:  (gs, card) => gs.increasePower(card.power),
};
// ...
STRATEGIES[card.type]?.(this._gameState, card);
```

## 3. Event-Driven Communication

- Managers emit events; GameScene listens.
- All event names are constants in `GameEvents` (EventHelper.js).
- Use `registerEvents()` / `unregisterEvents()` for bulk wiring.

## 4. Data-Driven Definitions

Card definitions, slot definitions, text templates, etc. live as **plain arrays/objects**
at the top of the file, not buried inside methods.

## 5. Helpers Over Inline Logic

- **ArrayHelper** for any splice/filter/find pattern
- **PhaserHelper** for creating rects, texts, hover effects
- **GeometryHelper** for position & zone calculations
- **DragHelper** for drag movement

## 6. JSDoc on Every Public Method

Every exported class and public method has a JSDoc block with `@param` and `@returns`.

## 7. File Size

No file should exceed ~200 lines. If it does, split into:
- A data/config file (constants, definitions)
- A logic file (methods)
- A display file (Phaser objects)

## 8. Naming

| Kind | Convention | Example |
|------|-----------|---------|
| Class | PascalCase | `GamePlayManager` |
| Constant | UPPER_SNAKE | `CARD_WIDTH`, `CardType.MONSTER` |
| Private method | `_camelCase` | `_handleDragEnd()` |
| Event | `namespace:camelCase` | `hand:cardPlayRequested` |
| File | PascalCase.js | `CardAnimator.js` |
