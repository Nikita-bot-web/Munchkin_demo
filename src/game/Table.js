// Table class - Manages the play area where cards are played
export class Table {
    constructor(scene) {
        this.scene = scene;
        this.playedCards = []; // Array of Card objects on the table
        this.playedCardElements = []; // Array of Phaser game objects

        // Visual properties
        this.position = {
            x: 630,
            y: 250
        };
        this.dimensions = {
            width: 1000,
            height: 350
        };
    }

    /**
     * Add a card to the table
     * @param {Card} card - The card to play
     */
    playCard(card) {
        this.playedCards.push(card);
    }

    /**
     * Remove a card from the table
     * @param {Card} card - The card to remove
     */
    removeCard(card) {
        const index = this.playedCards.indexOf(card);
        if (index !== -1) {
            this.playedCards.splice(index, 1);
        }
    }

    /**
     * Get all cards on the table
     * @returns {Card[]}
     */
    getPlayedCards() {
        return [...this.playedCards];
    }

    /**
     * Get number of cards on table
     * @returns {number}
     */
    getPlayedCardCount() {
        return this.playedCards.length;
    }

    /**
     * Check if table is empty
     * @returns {boolean}
     */
    isEmpty() {
        return this.playedCards.length === 0;
    }

    /**
     * Store a card element (Phaser object)
     * @param {Phaser.GameObjects.GameObject} element
     */
    addCardElement(element) {
        this.playedCardElements.push(element);
    }

    /**
     * Get all card elements on table
     * @returns {Phaser.GameObjects.GameObject[]}
     */
    getCardElements() {
        return this.playedCardElements;
    }

    /**
     * Clear all cards from table (destroy visual elements)
     */
    clearTable() {
        this.playedCardElements.forEach(element => element.destroy());
        this.playedCardElements = [];
        this.playedCards = [];
    }

    /**
     * Check if point is within table bounds
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    isPointInArea(x, y) {
        return (
            x > (this.position.x - this.dimensions.width / 2) &&
            x < (this.position.x + this.dimensions.width / 2) &&
            y > (this.position.y - this.dimensions.height / 2) &&
            y < (this.position.y + this.dimensions.height / 2)
        );
    }

    /**
     * Check if point is in hand area (bottom of screen)
     * @param {number} y
     * @returns {boolean}
     */
    isPointInHandArea(y) {
        return y > this.scene.game.canvas.height - 250;
    }
}
