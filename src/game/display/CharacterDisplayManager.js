/**
 * CharacterDisplayManager – renders the character panel with equipment slots.
 *
 * Emits (via scene.events):
 *   GameEvents.CHARACTER_SLOT_CLICK (slotKey)
 */
import { getCardColor } from './CardColorScheme.js';
import { PhaserHelper } from '../utils/PhaserHelper.js';
import { GameEvents } from '../utils/EventHelper.js';

/** Default (empty) slot visual state. */
const SLOT_EMPTY = { fill: 0x2a2a4a, stroke: 0x4488cc };
/** Hover (occupied) slot visual state. */
const SLOT_HOVER = { fill: 0x4a2a2a, stroke: 0xff4444 };

const SLOT_DEFINITIONS = [
    { key: 'leftHand',  label: 'Left Hand',  offsetY: 20, offsetX: -170 },
    { key: 'rightHand', label: 'Right Hand', offsetY: 20, offsetX: 70 },
    { key: 'footwear',  label: 'Boots',      offsetY: 100, offsetX: -50},
    { key: 'armor',     label: 'Armor',      offsetY: -10, offsetX: -50 },
    { key: 'headwear',  label: 'Headwear',   offsetY: -80, offsetX: -50 },
];

export class CharacterDisplayManager {
    constructor(scene, character) {
        this.scene     = scene;
        this.character = character;
        this.slotBoxes = {};
        this.slotTexts = {};
    }

    // ── Public API ─────────────────────────────────────────

    /** Create the full character panel. */
    createCharacterDisplay() {
        const { x: cx, y: cy } = this.character.position;

        PhaserHelper.createRect(this.scene, cx, cy,
            this.character.width, this.character.height, 0x1a1a3a,
            { strokeWidth: 2, strokeColor: 0x6666ff });

        PhaserHelper.createText(this.scene, cx, cy - 140, 'CHARACTER',
            { fontSize: '16px', fill: '#6666ff', align: 'center', fontStyle: 'bold' });

        SLOT_DEFINITIONS.forEach(def =>
            this._createSlotUI(def, cx + (def.offsetX || 0), cy + (def.offsetY || 0)));

        this.updateAllSlots();
    }

    /** Refresh every slot's text / colour. */
    updateAllSlots() {
        Object.keys(this.character.slots).forEach(k => this.updateSlotDisplay(k));
    }

    /** Refresh a single slot. */
    updateSlotDisplay(slotKey) {
        const slot    = this.character.slots[slotKey];
        const box     = this.slotBoxes[slotKey];
        const textObj = this.slotTexts[slotKey];

        if (!slot.isOccupied()) {
            textObj.setText('Empty');
            this._applySlotStyle(box, SLOT_EMPTY);
            box.setAlpha(1);
            return;
        }

        const card  = slot.equippedCard;
        const color = getCardColor(card);
        textObj.setText(`${card.name}\n+${card.power}`);
        box.setFillStyle(color);
        box.setAlpha(0.3);
        box.setStrokeStyle(2, color);
    }

    // ── Private ────────────────────────────────────────────

    /** @private – build UI for one slot */
    _createSlotUI({ key, label }, cx, y) {
        PhaserHelper.createText(this.scene, cx + 10, y - 40, `${label}:`,
            { fontSize: '11px', fill: '#88ccff', align: 'left' },
            { center: false });

        const box = PhaserHelper.createRect(this.scene, cx + 50, y, 100, 40, SLOT_EMPTY.fill,
            { strokeWidth: 2, strokeColor: SLOT_EMPTY.stroke, depth: 1 });
        box.setInteractive({ useHandCursor: true });
        box.slotKey = key;
        this.slotBoxes[key] = box;

        const text = PhaserHelper.createText(this.scene, cx + 50, y, 'Empty',
            { fontSize: '10px', fill: '#88ccff', align: 'center' },
            { depth: 2 });
        this.slotTexts[key] = text;

        this._addSlotInteractions(box, key);
    }

    /** @private – hover + click on a slot */
    _addSlotInteractions(box, key) {
        box.on('pointerover', () => {
            if (!this.character.slots[key].isOccupied()) return;
            this._applySlotStyle(box, SLOT_HOVER);
        });

        box.on('pointerout', () => {
            // Always reset to default – updateSlotDisplay will recolour occupied slots next frame
            this._applySlotStyle(box, SLOT_EMPTY);
        });

        box.on('pointerdown', () => {
            if (!this.character.slots[key].isOccupied()) return;
            this.scene.events.emit(GameEvents.CHARACTER_SLOT_CLICK, key);
        });
    }

    /** @private – apply a { fill, stroke } style pair */
    _applySlotStyle(box, { fill, stroke }) {
        box.setFillStyle(fill);
        box.setStrokeStyle(2, stroke);
    }
}
