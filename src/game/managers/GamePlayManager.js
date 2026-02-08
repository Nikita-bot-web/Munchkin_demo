/**
 * GamePlayManager - Manages card playing, undoing, and game flow.
 *
 * Card effects are dispatched via lookup maps instead of if/else chains.
 *
 * @example
 *   const mgr = new GamePlayManager(gameState, character, scene);
 *   mgr.playCard(card, 2);
 *   mgr.undoPlayCard(card);
 */
import { CardType } from '../Card.js';

export class GamePlayManager {
    constructor(gameStateManager, characterManager, scene) {
        this.gameState = gameStateManager;
        this.character = characterManager;
        this.scene = scene;

        /**
         * Strategy map: card type → function that applies the card's effect.
         * Add new card types here instead of extending an if/else chain.
         * @private
         */
        this._applyStrategies = {
            [CardType.MONSTER]:  (card) => this.gameState.increasePower(card.power),
            [CardType.TREASURE]: ()     => this.gameState.increaseLevel(),
            [CardType.SPELL]:    (card) => this._handleSpell(card),
            // Equipment cards have no immediate effect – power is added on equip.
        };

        /** @private */
        this._undoStrategies = {
            [CardType.MONSTER]:  (card) => this.gameState.decreasePower(card.power),
            [CardType.TREASURE]: ()     => this.gameState.decreaseLevel(),
            // Spell undo is not implemented yet; equipment has no play effect.
        };
    }

    // ── public API ─────────────────────────────────────────

    /**
     * Play a card from hand.
     * @param {import('../Card.js').Card} card
     * @param {number} handIndex
     * @returns {boolean}
     */
    playCard(card, handIndex) {
        // Find actual index by card reference — the closure index may be stale
        // after prior undo operations that push cards to the end of the array.
        const actualIndex = this.gameState.playerHand.indexOf(card);
        if (actualIndex >= 0) {
            this.gameState.removeCardFromHand(actualIndex);
        }
        this.gameState.addPlayedCard(card);
        this._applyCardEffect(card);
        console.log(`Played: ${card.name}`);
        return true;
    }

    /**
     * Undo playing a card (return to hand).
     * @param {import('../Card.js').Card} card
     */
    undoPlayCard(card) {
        const wasPlayed = this.gameState.removePlayedCard(card);
        if (!wasPlayed) {
            console.warn(`Card not in played cards, skipping undo: ${card.name}`);
            return;
        }
        this.gameState.addCardToHand(card);
        this._undoCardEffect(card);
        console.log(`Undid: ${card.name}`);
    }

    /** @param {import('../Card.js').Card} card */
    canPlayToPlayArea(card) {
        return true; // Equipment cards can now be played on the table
    }

    /** @param {import('../Card.js').Card} card */
    canEquipCard(card) {
        return card.isEquipment;
    }

    /**
     * Clear all non-equipped played cards and recalculate power.
     * @returns {number} equipment power
     */
    clearPlayedCardsExceptEquipped() {
        const equippedCards = this.character.getEquippedCards();

        this.gameState.clearPlayedCards();
        equippedCards.forEach(card => this.gameState.addPlayedCard(card));

        // Set power to level (base power) + equipment power
        const equipmentPower = this.character.getEquipmentPower();
        this.gameState.setPower(this.gameState.playerLevel + equipmentPower);
        return equipmentPower;
    }

    /**
     * Clear ALL played cards (including equipped ones) and reset power.
     */
    clearAllPlayedCards() {
        this.gameState.clearPlayedCards();
        this.gameState.setPower(0);
    }

    /** @returns {{ level: number, power: number, handSize: number, playedCount: number }} */
    getStateSnapshot() {
        return {
            level: this.gameState.playerLevel,
            power: this.gameState.playerPower,
            handSize: this.gameState.getHandSize(),
            playedCount: this.gameState.getPlayedCardCount(),
        };
    }

    // ── private ────────────────────────────────────────────

    /** @private */
    _applyCardEffect(card) {
        const strategy = this._applyStrategies[card.type];
        if (strategy) strategy(card);
    }

    /** @private */
    _undoCardEffect(card) {
        const strategy = this._undoStrategies[card.type];
        if (strategy) strategy(card);
    }

    /** @private */
    _handleSpell(card) {
        // TODO: Implement full spell system
        if (card.name === 'Heal') {
            alert('Healing!');
        }
    }
}
