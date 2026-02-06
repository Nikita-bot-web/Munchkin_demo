// Hand class - Manages player's hand cards
export class Hand {
    constructor(scene) {
        this.scene = scene;
        this.cards = []; // Array of Card objects
        this.cardElements = []; // Array of Phaser game objects representing cards

        // Visual properties
        this.position = {
            startX: 100,
            cardSpacing: 150,
            baseY: scene.game.canvas.height - 150
        };
    }

    /**
     * Add a card to the hand
     * @param {Card} card - The card to add
     */
    addCard(card) {
        this.cards.push(card);
    }

    /**
     * Remove a card from the hand
     * @param {Card} card - The card to remove
     */
    removeCard(card) {
        const index = this.cards.indexOf(card);
        if (index !== -1) {
            this.cards.splice(index, 1);
        }
    }

    /**
     * Get card at index
     * @param {number} index
     * @returns {Card}
     */
    getCardAt(index) {
        return this.cards[index];
    }

    /**
     * Get all cards in hand
     * @returns {Card[]}
     */
    getAllCards() {
        return [...this.cards];
    }

    /**
     * Get number of cards in hand
     * @returns {number}
     */
    getCardCount() {
        return this.cards.length;
    }

    /**
     * Check if hand is full (max  cards)
     * @returns {boolean}
     */
    isFull() {
        return this.cards.length >= 6;
    }

    /**
     * Clear all cards from hand (destroy visual elements)
     */
    clearHandDisplay() {
        this.cardElements.forEach(element => element.destroy());
        this.cardElements = [];
    }

    /**
     * Get visual position for card at index
     * @param {number} index
     * @returns {{x: number, y: number}}
     */
    getCardPosition(index) {
        return {
            x: this.position.startX + (index * this.position.cardSpacing),
            y: this.position.baseY
        };
    }

    /**
     * Store a card element (Phaser object)
     * @param {Phaser.GameObjects.GameObject} element
     */
    addCardElement(element) {
        this.cardElements.push(element);
    }

    /**
     * Get all card elements
     * @returns {Phaser.GameObjects.GameObject[]}
     */
    getCardElements() {
        return this.cardElements;
    }
}
