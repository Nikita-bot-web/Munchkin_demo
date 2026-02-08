/**
 * HandDisplayManager – visual display of cards in the player's hand.
 *
 * Emits (via scene.events):
 *   GameEvents.HAND_CARD_PLAY   (card, index)
 *   GameEvents.HAND_CARD_UNPLAY (card)
 *   GameEvents.HAND_CARD_EQUIP  (card, cardRect, pointer)
 */
import { getCardColor } from './CardColorScheme.js';
import { GeometryHelper } from '../utils/GeometryHelper.js';
import { DragHelper } from '../utils/DragHelper.js';
import { GameEvents } from '../utils/EventHelper.js';
import { PhaserHelper } from '../utils/PhaserHelper.js';
import { ArrayHelper } from '../utils/ArrayHelper.js';

const CARD_WIDTH  = 120;
const CARD_HEIGHT = 180;
const START_X     = 100;
const CARD_SPACING = 150;
const HOVER_SCALE = 1.1;
const DRAG_SCALE  = 1.05;

/** Text templates used for each card. */
const CARD_TEXT_DEFS = [
    { key: 'name',  offsetY: -60, style: { fontSize: '14px', fill: '#000000', align: 'center', wordWrap: { width: 100 } } },
    { key: 'power', offsetY:   65, style: { fontSize: '11px', fill: '#000000', align: 'center' }, format: (c) => `Pow: ${c.power}` },
    { key: 'type',  offsetY:  75, style: { fontSize: '11px',  fill: '#000000', align: 'center' } },
    { key: 'description',  offsetY:  -30, style: { fontSize: '11px',  fill: '#000000', align: 'center' }, format: (c) => c.description },
];

export class HandDisplayManager {
    constructor(scene) {
        this.scene = scene;
        this.cardElements = [];
    }

    /** Base Y for hand cards. */
    getBaseY() { return this.scene.game.canvas.height - 150; }

    /** Destroy every visual element. */
    clearDisplay() {
        this.cardElements.forEach(el => el.destroy());
        this.cardElements = [];
    }

    /**
     * Render the full hand.
     * @param {Card[]} hand
     * @param {Object}  playArea
     * @param {Function} canPlayCard  – (card)→boolean
     */
    displayHand(hand, playArea, canPlayCard) {
        this.clearDisplay();
        const baseY = this.getBaseY();
        hand.forEach((card, index) => {
            const x = GeometryHelper.calculateHandCardPosition(index, START_X, CARD_SPACING, baseY).x;
            this._createCard(card, index, x, baseY, playArea, canPlayCard);
        });
    }

    // ── Card element access ────────────────────────────────

    /** @returns {Phaser.GameObjects.GameObject[]} */
    getCardElements() { return this.cardElements; }

    /** Remove a single element from the tracked list. */
    removeCardElement(element) { ArrayHelper.removeFirst(this.cardElements, element); }

    /**
     * Stub overridden by GameScene to check play state.
     * @param {Card} _card
     * @returns {boolean}
     */
    isCardPlayed(_card) { return false; }

    // ── Private: card creation ─────────────────────────────

    /** @private */
    _createCard(card, index, x, y, playArea, canPlayCard) {
        const cardRect = this._createCardRect(card, index, x, y);
        const textElements = this._createCardTexts(card, x, y, cardRect);
        cardRect.textElements = textElements;

        this._setupCardDrag(cardRect, card, index, playArea, canPlayCard);
        PhaserHelper.addScaleHover(cardRect, HOVER_SCALE);
    }

    /** @private – create the coloured rectangle for a card */
    _createCardRect(card, index, x, y) {
        const color = getCardColor(card);
        const rect = PhaserHelper.createRect(this.scene, x, y, CARD_WIDTH, CARD_HEIGHT, color);
        rect.setInteractive({ draggable: true });
        rect.card      = card;
        rect.cardIndex = index;
        rect.originalX = x;
        rect.originalY = y;
        this.cardElements.push(rect);
        return rect;
    }

    /** @private – create the name / power / type labels */
    _createCardTexts(card, x, y, cardRect) {
        return CARD_TEXT_DEFS.map(def => {
            const content = def.format ? def.format(card) : card[def.key];
            const text = PhaserHelper.createText(this.scene, x, y + def.offsetY, content, def.style);
            text.offsetY  = def.offsetY;
            text.cardRect = cardRect;
            this.cardElements.push(text);
            return text;
        });
    }

    // ── Private: drag logic (flat / guard-clause) ──────────

    /** @private */
    _setupCardDrag(cardRect, card, index, playArea, canPlayCard) {
        this.scene.input.setDraggable(cardRect);

        cardRect.on('dragstart', () => {
            cardRect.setScale(DRAG_SCALE);
            cardRect.setDepth(10);
            cardRect.textElements.forEach(t => t.setDepth(11));
            cardRect.isDragging = true;
        });

        cardRect.on('drag', (pointer) => DragHelper.moveCardDuringDrag(cardRect, pointer));

        cardRect.on('dragend', (pointer) => {
            cardRect.isDragging = false;
            this._handleDragEnd(card, cardRect, index, pointer, playArea, canPlayCard);
            cardRect.setScale(1);
            cardRect.setDepth(1);
        });
    }

    /**
     * Determine the correct action after a drag ends.
     * Uses early-return guard clauses instead of nested if/else.
     * @private
     */
    _handleDragEnd(card, cardRect, index, pointer, playArea, canPlayCard) {
        // Safety check: only process if this card element is still in our tracking
        if (!this.cardElements.includes(cardRect)) {
            console.log(`Ignoring drag for card not in hand: ${card.name}`);
            return;
        }
        
        const zones = this._getDropZones(pointer, playArea);

        // Equipment path
        if (card.isEquipment) return this._handleEquipmentDrop(card, cardRect, index, pointer, zones);

        // Non-equipment path
        return this._handleNormalDrop(card, index, cardRect, zones, canPlayCard);
    }

    /** @private */
    _handleEquipmentDrop(card, cardRect, index, pointer, { inPlayArea, inHandArea }) {
        if (inPlayArea) {
            return this.scene.events.emit(GameEvents.HAND_CARD_PLAY, card, index);
        }
        if (inHandArea && this.isCardPlayed(card)) {
            return this.scene.events.emit(GameEvents.HAND_CARD_UNPLAY, card);
        }
        DragHelper.returnCardToOriginal(cardRect);
    }

    /** @private */
    _handleNormalDrop(card, index, cardRect, { inPlayArea, inHandArea }, canPlayCard) {
        const played = this.isCardPlayed(card);

        if (played && !inPlayArea && inHandArea) {
            return this.scene.events.emit(GameEvents.HAND_CARD_UNPLAY, card);
        }
        if (!played && inPlayArea && canPlayCard(card)) {
            return this.scene.events.emit(GameEvents.HAND_CARD_PLAY, card, index);
        }
        DragHelper.returnCardToOriginal(cardRect);
    }

    /** @private – compute all drop-zone booleans once */
    _getDropZones(pointer, playArea) {
        return {
            inPlayArea:      GeometryHelper.isInPlayArea(pointer.x, pointer.y, playArea),
            inHandArea:      GeometryHelper.isInHandArea(pointer.y, this.scene.game.canvas.height),
            inCharacterArea: GeometryHelper.isInCharacterArea(pointer.x),
        };
    }
}
