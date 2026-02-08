/**
 * GameStateManager - Pure data store for player stats and card lists.
 *
 * This class has NO side-effects and NO UI coupling.
 * It can be serialised / cloned for save-game or testing.
 *
 * @example
 *   const gs = new GameStateManager();
 *   gs.addCardToHand(card);
 *   gs.increaseLevel(2);
 */
import { ArrayHelper } from '../utils/ArrayHelper.js';

export class GameStateManager {
    constructor() {
        this.playerLevel = 1;
        this.playerPower = 1;
        /** @type {import('../Card.js').Card[]} */
        this.playerHand = [];
        /** @type {import('../Card.js').Card[]} */
        this.playedCards = [];
    }

    // ── reset ──────────────────────────────────────────────

    /** Reset all state to initial values */
    resetGameState() {
        this.playerLevel = 1;
        this.playerPower = 1;
        this.playerHand = [];
        this.playedCards = [];
    }

    // ── hand management ────────────────────────────────────

    /** @param {import('../Card.js').Card} card */
    addCardToHand(card) { this.playerHand.push(card); }

    /**
     * @param {number} index
     * @returns {import('../Card.js').Card|undefined}
     */
    removeCardFromHand(index) {
        return ArrayHelper.removeAtIndex(this.playerHand, index);
    }

    /** @returns {number} */
    getHandSize() { return this.playerHand.length; }

    // ── played cards ───────────────────────────────────────

    /** @param {import('../Card.js').Card} card */
    addPlayedCard(card) { this.playedCards.push(card); }

    /**
     * @param {import('../Card.js').Card} card
     * @returns {boolean}
     */
    removePlayedCard(card) {
        return ArrayHelper.removeFirst(this.playedCards, card);
    }

    /** @param {import('../Card.js').Card} card */
    isCardPlayed(card) { return this.playedCards.includes(card); }

    /** @returns {number} */
    getPlayedCardCount() { return this.playedCards.length; }

    /** Clear all played cards */
    clearPlayedCards() { this.playedCards = []; }

    // ── level helpers ──────────────────────────────────────

    /** @param {number} [amount=1] */
    increaseLevel(amount = 1) { 
        this.playerLevel += amount; 
        // Update power to maintain level + equipment relationship
        // This will be recalculated properly during turn end
    }

    /** @param {number} [amount=1] */
    decreaseLevel(amount = 1) { 
        this.playerLevel = Math.max(1, this.playerLevel - amount);
        // Power will be recalculated properly during turn end  
    }

    // ── power helpers ──────────────────────────────────────

    /** @param {number} [amount=1] */
    increasePower(amount = 1) { this.playerPower += amount; }

    /** @param {number} [amount=1] */
    decreasePower(amount = 1) { this.playerPower -= amount; }

    /** @param {number} amount */
    setPower(amount) { this.playerPower = Math.max(0, amount); }
}
