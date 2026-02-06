/**
 * UIManager – creates and updates all HUD elements (stats, buttons, deck counter).
 *
 * Emits (via scene.events):
 *   GameEvents.UI_MENU_CLICKED
 *   GameEvents.UI_RESTART_CLICKED
 *   GameEvents.UI_DRAW_CARD_CLICKED
 *   GameEvents.UI_END_TURN_CLICKED
 */
import { ButtonFactory } from './buttons/ButtonFactory.js';
import { TextStyles } from './buttons/ButtonStyles.js';
import { GameEvents } from '../utils/EventHelper.js';

export class UIManager {
    constructor(scene) {
        this.scene = scene;
        this.levelText = null;
        this.powerText = null;
        this.deckText  = null;
    }

    // ── Setup ──────────────────────────────────────────────

    /** Build all UI elements once. */
    createUI(gameState, deck) {
        this._createPlayerStatsDisplay(gameState);
        this._createDeckDisplay(deck);
        this._createButtons();
        this.scene.input.keyboard.on('keydown-ESC', () =>
            this.scene.events.emit(GameEvents.UI_MENU_CLICKED));
    }

    // ── Updates ────────────────────────────────────────────

    updateLevelDisplay(level) { this.levelText?.setText(`Level: ${level}`); }
    updatePowerDisplay(power) { this.powerText?.setText(`Power: ${power}`); }
    updateDeckDisplay(remaining) { this.deckText?.setText(`Cards in Deck: ${remaining}`); }

    updateAllDisplays(gameState, deck) {
        this.updateLevelDisplay(gameState.playerLevel);
        this.updatePowerDisplay(gameState.playerPower);
        this.updateDeckDisplay(deck.cards.length);
    }

    // ── Private ────────────────────────────────────────────

    /** @private */
    _createPlayerStatsDisplay(gameState) {
        const ls = TextStyles.LEVEL;
        const ps = TextStyles.POWER;
        this.levelText = this.scene.add.text(ls.position.x, ls.position.y,
            `Level: ${gameState.playerLevel}`, { fontSize: ls.fontSize, fill: ls.fill });
        this.powerText = this.scene.add.text(ps.position.x, ps.position.y,
            `Power: ${gameState.playerPower}`, { fontSize: ps.fontSize, fill: ps.fill });
    }

    /** @private */
    _createDeckDisplay(deck) {
        const ds = TextStyles.DECK;
        this.deckText = this.scene.add.text(ds.position.x, ds.position.y,
            `Cards in Deck: ${deck.cards.length}`,
            { fontSize: ds.fontSize, fill: ds.fill, align: ds.align });
    }

    /** @private */
    _createButtons() {
        const emit = (evt) => () => this.scene.events.emit(evt);
        ButtonFactory.createMenuButton(this.scene, emit(GameEvents.UI_MENU_CLICKED));
        ButtonFactory.createRestartButton(this.scene, emit(GameEvents.UI_RESTART_CLICKED));
        ButtonFactory.createDrawCardButton(this.scene, emit(GameEvents.UI_DRAW_CARD_CLICKED));
        ButtonFactory.createEndTurnButton(this.scene, emit(GameEvents.UI_END_TURN_CLICKED));
    }
}
