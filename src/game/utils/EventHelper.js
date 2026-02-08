/**
 * EventHelper - Centralized event name registry and helpers
 *
 * Every event in the game is defined here as a constant.
 * This prevents typos, enables autocomplete, and serves as the
 * single source of truth for the event bus.
 *
 * @example
 *   import { GameEvents } from '../utils/EventHelper.js';
 *   scene.events.emit(GameEvents.UI_MENU_CLICKED);
 *   scene.events.on(GameEvents.HAND_CARD_PLAY, handler, this);
 */

// ── UI Button Events ──────────────────────────────────────
export const GameEvents = {
    // UI buttons
    UI_MENU_CLICKED:       'ui:menuClicked',
    UI_RESTART_CLICKED:    'ui:restartClicked',
    UI_DRAW_CARD_CLICKED:  'ui:drawCardClicked',
    UI_END_TURN_CLICKED:   'ui:endTurnClicked',

    // Hand display interactions
    HAND_CARD_PLAY:        'hand:cardPlayRequested',
    HAND_CARD_UNPLAY:      'hand:cardUnplayRequested',
    HAND_CARD_EQUIP:       'hand:cardEquipRequested',

    // Played card interactions
    PLAYED_CARD_CLICK:     'playedCard:clicked',

    // Character display interactions
    CHARACTER_SLOT_CLICK:  'character:slotClicked',

    // Animation completions
    ANIM_STACK_DONE:       'animation:stackingCompleted',
    ANIM_FADE_DONE:        'animation:fadeCompleted',
    ANIM_MOVE_DONE:        'animation:moveCompleted',
};

/**
 * Register multiple event listeners on a Phaser scene at once
 * @param {Phaser.Scene} scene
 * @param {Object.<string, Function>} eventMap  - { eventName: handler }
 * @param {*} [context] - optional `this` context
 */
export function registerEvents(scene, eventMap, context) {
    for (const [event, handler] of Object.entries(eventMap)) {
        scene.events.on(event, handler, context);
    }
}

/**
 * Unregister multiple event listeners from a Phaser scene
 * @param {Phaser.Scene} scene
 * @param {Object.<string, Function>} eventMap
 * @param {*} [context]
 */
export function unregisterEvents(scene, eventMap, context) {
    for (const [event, handler] of Object.entries(eventMap)) {
        scene.events.off(event, handler, context);
    }
}
