import { Deck } from './Deck.js';
import { Hand } from './Hand.js';
import { Table } from './Table.js';
import { Character } from './Character.js';

// Game managers
import { GameStateManager } from './managers/GameStateManager.js';
import { GamePlayManager } from './managers/GamePlayManager.js';
import { EquipmentManager } from './managers/EquipmentManager.js';

// UI and Display
import { UIManager } from './ui/UIManager.js';
import { PlayAreaRenderer } from './display/PlayAreaRenderer.js';
import { HandDisplayManager } from './display/HandDisplayManager.js';
import { CharacterDisplayManager } from './display/CharacterDisplayManager.js';

// Animation
import { CardAnimator } from './animation/CardAnimator.js';

// Utils
import { GameEvents, registerEvents } from './utils/EventHelper.js';
import { ArrayHelper } from './utils/ArrayHelper.js';

const INITIAL_HAND_SIZE = 5;
const MAX_HAND_SIZE = 6;
const TABLE_CLEAR_DELAY = 2000;
const HAND_REDRAW_DELAY = 600;

/**
 * GameScene – main gameplay scene.
 *
 * Responsibilities:
 *  1. Initialise all managers and display objects.
 *  2. Wire events (using GameEvents constants).
 *  3. Orchestrate game flow between managers.
 *
 * All nested if/else has been replaced with guard-clause / early-return style.
 */
export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.deck = new Deck();
        this.hand = null;
        this.table = null;
        this.character = null;

        this.gameState = null;
        this.gamePlay = null;
        this.equipment = null;
        this.uiManager = null;

        this.handDisplay = null;
        this.characterDisplay = null;
        this.cardAnimator = null;

        this.playArea = null;
        this.playedCardElements = [];
    }

    // ── Phaser lifecycle ───────────────────────────────────

    preload() { /* No assets to preload – everything is drawn dynamically */ }

    create() {
        this._initManagers();
        this._initDisplay();
        this._registerEvents();

        this.deck.shuffle();
        this._drawInitialHand();
        this.uiManager.createUI(this.gameState, this.deck);
        this.characterDisplay.createCharacterDisplay();
        this._displayHand();
    }

    update() { /* event-driven – nothing in the loop */ }

    // ── Initialisation (private) ───────────────────────────

    /** @private */
    _initManagers() {
        this.gameState = new GameStateManager();
        this.hand = new Hand(this);
        this.table = new Table(this);
        this.character = new Character(this);
        this.gamePlay = new GamePlayManager(this.gameState, this.character, this);
        this.equipment = new EquipmentManager(this.character);
    }

    /** @private */
    _initDisplay() {
        this.uiManager = new UIManager(this);
        this.cardAnimator = new CardAnimator(this);
        this.handDisplay = new HandDisplayManager(this);
        this.characterDisplay = new CharacterDisplayManager(this, this.character);
        this.playArea = PlayAreaRenderer.createPlayArea(this);
    }

    /** @private – single place for every event wiring */
    _registerEvents() {
        registerEvents(this, {
            [GameEvents.UI_MENU_CLICKED]:      () => this.returnToMenu(),
            [GameEvents.UI_RESTART_CLICKED]:   () => this.restartGame(),
            [GameEvents.UI_DRAW_CARD_CLICKED]: () => this.drawNewCard(),
            [GameEvents.UI_END_TURN_CLICKED]:  () => this.endTurn(),
            [GameEvents.HAND_CARD_PLAY]:       this._playCard,
            [GameEvents.HAND_CARD_UNPLAY]:     this._undoPlayCard,
            // Equipment auto-equips when played. Click character slot to unequip.
            [GameEvents.CHARACTER_SLOT_CLICK]: this._unequipFromSlot,
            [GameEvents.PLAYED_CARD_CLICK]:    this._handlePlayedCardClick,
        }, this);
    }

    // ── Game state (public) ────────────────────────────────

    returnToMenu() {
        this.gameState.resetGameState();
        this.playedCardElements = [];
        this.scene.start('MenuScene');
    }

    restartGame() {
        this.gameState.resetGameState();
        this.deck = new Deck();
        
        // Properly destroy all played card visual elements before clearing arrays
        this.playedCardElements.forEach(element => {
            if (element && element.destroy) {
                element.destroy();
            }
        });
        this.playedCardElements = [];
        
        this.character.clearEquipment();
        this.table.clearTable();
        this.table = new Table(this);

        this.deck.shuffle();
        this._drawInitialHand();

        this.uiManager.updateAllDisplays(this.gameState, this.deck);
        this.characterDisplay.updateAllSlots();
        this._displayHand();

        console.log('Game restarted!');
    }

    // ── Card playing (public) ──────────────────────────────

    drawNewCard() {
        if (this.gameState.getHandSize() >= MAX_HAND_SIZE) {
            return alert(`Hand full! Max ${MAX_HAND_SIZE} cards`);
        }
        const card = this.deck.drawCard();
        if (!card) return alert('Deck is empty!');

        this.gameState.addCardToHand(card);
        this.hand.addCard(card);
        this._displayHand();
    }

    endTurn() {
        if (this.gameState.getPlayedCardCount() === 0) {
            return alert('No cards played! Play some cards first.');
        }
        this.cardAnimator.stackCardsWithPhysics(
            this.gameState.playedCards,
            this.playedCardElements,
            this.playArea,
        );
        this.time.delayedCall(TABLE_CLEAR_DELAY, () => this._clearTable());
    }

    // ── Private: hand display ──────────────────────────────

    /** @private */
    _drawInitialHand() {
        for (let i = 0; i < INITIAL_HAND_SIZE; i++) {
            const card = this.deck.drawCard();
            if (!card) break;
            this.gameState.addCardToHand(card);
            this.hand.addCard(card);
        }
    }

    /** @private */
    _displayHand() {
        this.handDisplay.clearDisplay();
        this.handDisplay.displayHand(
            this.gameState.playerHand,
            this.playArea,
            (card) => this.gamePlay.canPlayToPlayArea(card),
        );
        // Override the isCardPlayed method properly
        this.handDisplay.isCardPlayed = (card) => this.gameState.isCardPlayed(card);
        this.uiManager.updateDeckDisplay(this.deck.cards.length);
    }

    // ── Private: play / undo / clear ───────────────────────

    /** @private */
    _playCard(card, index) {
        this.gamePlay.playCard(card, index);
        
        // Auto-equip equipment cards when played on the table
        if (card.isEquipment) {
            const slot = this.equipment.tryEquipCard(card);
            if (slot) {
                this.gameState.increasePower(card.power);
                card.equippedThisTurn = true;
                this.characterDisplay.updateAllSlots();
            } else {
                // Equipment cannot be equipped due to conflict, unplay it
                alert('Cannot equip this item! Check for conflicts.');
                this.gamePlay.undoPlayCard(card);
                this.uiManager.updateAllDisplays(this.gameState, this.deck);
                return;
            }
        }
        
        this._transferCardElement(card, this.handDisplay, this.playedCardElements);
        this._setupPlayedCardClickHandler(card);
        this.uiManager.updateAllDisplays(this.gameState, this.deck);
    }

    /** @private */
    _undoPlayCard(card) {
        this.gamePlay.undoPlayCard(card);
        this._handleUnequipOnUndo(card);
        this._transferCardElement(card, this.playedCardElements, this.handDisplay);
        this.uiManager.updateAllDisplays(this.gameState, this.deck);
        this.characterDisplay.updateAllSlots();
    }

    /** @private */
    _clearTable() {
        const equippedCards = this.equipment.getEquippedCards();
        equippedCards.forEach(c => { c.equippedThisTurn = false; });

        // Fade out ALL played cards (including equipped ones)
        this.cardAnimator.fadeOutCards(
            this.playedCardElements,
            this.gameState.playedCards,
            [], // Empty array means fade out all cards
        );

        // Clear all played cards from the game state EXCEPT equipped ones
        this.gamePlay.clearPlayedCardsExceptEquipped();
        this.uiManager.updateAllDisplays(this.gameState, this.deck);
        this.characterDisplay.updateAllSlots();

        // Clear all played card elements from the table
        this.playedCardElements = [];

        this.time.delayedCall(HAND_REDRAW_DELAY, () => this._displayHand());
        console.log('Turn ended! All cards cleared from table.');
    }

    // ── Private: equipment ─────────────────────────────────

    /** @private */
    _tryEquipCard(card, cardRect, _pointer) {
        // If already equipped this turn, toggle-unequip instead of re-equipping
        if (card.equippedThisTurn) {
            this._toggleUnequip(card);
            return;
        }

        // If the card is already in a slot (e.g. from a previous turn), skip
        if (this._getSlotKeyForCard(card)) {
            return;
        }

        const slot = this.equipment.tryEquipCard(card);

        if (!slot) {
            return alert('Cannot equip this item! Check for conflicts.');
        }

        // First equip this turn – move card from hand to played-cards state
        const handIndex = this.gameState.playerHand.indexOf(card);
        if (handIndex >= 0) {
            this.gameState.removeCardFromHand(handIndex);
        }
        this.gameState.addPlayedCard(card);

        const { x: charX, y: charY } = this.character.position;
        this.cardAnimator.moveCardToSlot(cardRect, charX + 50, charY);
        this.gameState.increasePower(card.power);
        card.equippedThisTurn = true;
        this.uiManager.updatePowerDisplay(this.gameState.playerPower);
        this.characterDisplay.updateAllSlots();
    }

    /** @private */
    _toggleUnequip(card) {
        const slotKey = this._getSlotKeyForCard(card);
        if (slotKey) this.equipment.unequipFromSlot(slotKey);
        this.gameState.decreasePower(card.power);
        card.equippedThisTurn = false;
        this.uiManager.updatePowerDisplay(this.gameState.playerPower);
        this.characterDisplay.updateAllSlots();
    }

    /** @private */
    _unequipFromSlot(slotKey) {
        const card = this.equipment.unequipFromSlot(slotKey);
        if (!card) return;

        this.gameState.removePlayedCard(card);
        this.gameState.addCardToHand(card);
        this.gameState.decreasePower(card.power);
        card.equippedThisTurn = false;
        
        // Transfer visual element from played cards back to hand
        this._transferCardElement(card, this.playedCardElements, this.handDisplay);
        
        this.uiManager.updatePowerDisplay(this.gameState.playerPower);
        this.characterDisplay.updateAllSlots(); // Update all slots for heavy weapons
        this._displayHand();
    }

    /** @private */
    _getSlotKeyForCard(card) {
        for (const key of Object.keys(this.character.slots)) {
            if (this.character.slots[key].equippedCard === card) return key;
        }
        return null;
    }

    // ── Private: helpers ───────────────────────────────────

    /**
     * If card is equipment that's currently equipped, unequip from all slots.
     * @private
     */
    _handleUnequipOnUndo(card) {
        if (!card.isEquipment) return;
        if (!this.equipment.getEquippedCards().includes(card)) return;

        // Find any slot with this card and unequip once 
        // (unequipFromSlot will handle multi-slot items properly)
        const slotWithCard = Object.values(this.character.slots).find(slot => slot.equippedCard === card);
        if (slotWithCard) {
            this.character.unequipFromSlot(slotWithCard);
        }
        
        this.gameState.decreasePower(card.power);
        this.uiManager.updatePowerDisplay(this.gameState.playerPower);
        card.equippedThisTurn = false;
    }

    /**
     * Move a card rectangle (and its text) between two element stores.
     * Works for both array → array and manager → array transfers.
     * @private
     */
    _transferCardElement(card, from, to) {
        // Determine source array & removal function
        const isFromManager = typeof from.getCardElements === 'function';
        const sourceArray = isFromManager ? from.getCardElements() : from;
        const removeFn = isFromManager
            ? (el) => from.removeCardElement(el)
            : (el) => ArrayHelper.removeFirst(from, el);

        // Determine target array & push function
        const isToManager = typeof to.cardElements !== 'undefined' && !Array.isArray(to);
        const pushFn = isToManager
            ? (el) => to.cardElements.push(el)
            : (el) => to.push(el);

        const cardRect = sourceArray.find(e => e.card === card && e.width > 50);
        if (!cardRect) return;

        removeFn(cardRect);
        pushFn(cardRect);

        (cardRect.textElements || []).forEach(text => {
            removeFn(text);
            pushFn(text);
        });
    }

    // ── Private: played card interaction ─────────────────────

    /**
     * Set up click handler for played cards to prevent double-equipping
     * @private
     */
    _setupPlayedCardClickHandler(card) {
        // Find the card element in playedCardElements
        const cardElement = this.playedCardElements.find(el => el.card === card);
        if (!cardElement) return;

        // Disable dragging to prevent re-equipping
        this.input.setDraggable(cardElement, false);
        
        // Add click handler that does nothing but prevents other behaviors
        cardElement.on('pointerdown', (pointer) => {
            // Prevent event propagation to stop any other handlers
            pointer.event.stopPropagation();
            this.events.emit(GameEvents.PLAYED_CARD_CLICK, card);
        });
    }

    /**
     * Handle clicks on played cards (prevents double equipping)
     * @private
     */
    _handlePlayedCardClick(card) {
        // Do nothing for equipment cards that are already played on the table
        // This prevents double-equipping when clicking equipment cards on the table
        console.log(`Clicked played card: ${card.name} (no action taken)`);
    }
}
