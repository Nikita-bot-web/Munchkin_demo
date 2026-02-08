import { EquipmentSlot } from './EquipmentSlot.js';
import { isHeavyWeapon, isFootwear, isArmor, getSlotsRequired } from './EquipmentTypes.js';

/**
 * Character – the player avatar with equipment slots.
 *
 * All equip routing uses a lookup map instead of if/else chains.
 * Slot iteration helpers are used to avoid repeated manual loops.
 */

/** @private Map equipment category → equip method key */
const EQUIP_ROUTES = {
    heavy:    '_tryEquipHeavyWeapon',
    light:    '_tryEquipLightWeapon',
    footwear: '_tryEquipToSlot',
    armor:    '_tryEquipToSlot',
};

/** Resolve which equip route to take for a given subtype. */
function resolveEquipRoute(subtype) {
    const slots = getSlotsRequired(subtype);
    if (slots === 2) return { route: 'heavy' };
    if (slots === 1) return { route: 'light' };
    if (isFootwear(subtype)) return { route: 'footwear', slot: 'footwear' };
    if (isArmor(subtype))    return { route: 'armor',    slot: 'armor' };
    return null;
}

export class Character {
    constructor(scene) {
        this.scene = scene;

        this.slots = {
            leftHand:  new EquipmentSlot('left-hand'),
            rightHand: new EquipmentSlot('right-hand'),
            footwear:  new EquipmentSlot('footwear'),
            armor:     new EquipmentSlot('armor'),
            headwear:  new EquipmentSlot('headwear'),
        };

        this.baseLevel = 1;
        this.basePower = 0;

        this.position = { x: 1350, y: 250 };
        this.width    = 400;
        this.height   = 350;
    }

    // ── Queries ────────────────────────────────────────────

    /** Does the character have a heavy (2-handed) weapon? */
    hasHeavyWeapon() {
        return this._handSlots().some(
            s => s.isOccupied() && isHeavyWeapon(s.equippedCard.subtype),
        );
    }

    /** @deprecated Use hasHeavyWeapon() */
    hasTwoHandedWeapon() { return this.hasHeavyWeapon(); }

    /** Would equipping `subtypeToEquip` conflict with current gear? */
    hasConflictingEquipment(subtypeToEquip) {
        const needed = getSlotsRequired(subtypeToEquip);
        if (needed === 2) return this._handSlots().some(s => s.isOccupied());
        if (needed === 1) return this.hasHeavyWeapon();
        return false;
    }

    /** Total power from all unique equipped cards. */
    getEquipmentPower() {
        return this._uniqueEquippedCards().reduce((sum, c) => sum + c.power, 0);
    }

    /** Deduplicated list of all equipped cards. */
    getEquippedCards() {
        return this._uniqueEquippedCards();
    }

    // ── Equip / Unequip ────────────────────────────────────

    /**
     * Try to equip a card to the best available slot.
     * @param {Card} card
     * @returns {EquipmentSlot|null}
     */
    tryEquip(card) {
        if (card.type !== 'equipment') return null;

        const info = resolveEquipRoute(card.subtype);
        if (!info) return null;

        const method = EQUIP_ROUTES[info.route];
        const targetSlot = info.slot ? this.slots[info.slot] : undefined;
        return this[method](card, targetSlot);
    }

    /**
     * Unequip from a given slot (handles heavy weapons automatically).
     * @param {EquipmentSlot} slot
     * @returns {Card|null}
     */
    unequipFromSlot(slot) {
        const card = slot.equippedCard;
        if (!card) return null;

        // For heavy weapons, unequip from both hand slots regardless of which was clicked
        if (isHeavyWeapon(card.subtype)) {
            this.slots.leftHand.unequip();
            this.slots.rightHand.unequip();
        } else {
            // For single-slot items, just unequip from the specific slot
            slot.unequip();
        }
        
        return card;
    }

    /** Remove all equipment. */
    clearEquipment() {
        Object.values(this.slots).forEach(s => s.unequip());
    }

    // ── Private: equip strategies ──────────────────────────

    /** @private */
    _tryEquipHeavyWeapon(card) {
        const [left, right] = this._handSlots();
        if (!left.canEquip(card, this) || !right.canEquip(card, this)) return null;
        left.equip(card);
        right.equip(card);
        return left;
    }

    /** @private */
    _tryEquipLightWeapon(card) {
        const slot = this._handSlots().find(s => s.canEquip(card, this));
        if (!slot) return null;
        slot.equip(card);
        return slot;
    }

    /** @private */
    _tryEquipToSlot(card, slot) {
        if (!slot?.canEquip(card, this)) return null;
        slot.equip(card);
        return slot;
    }

    // ── Private: helpers ───────────────────────────────────

    /** @private – shortcut to hand slots as an array */
    _handSlots() {
        return [this.slots.leftHand, this.slots.rightHand];
    }

    /** @private – unique equipped cards (heavy weapons appear once) */
    _uniqueEquippedCards() {
        const seen = new Set();
        const result = [];
        for (const slot of Object.values(this.slots)) {
            const card = slot.equippedCard;
            if (card && !seen.has(card)) {
                seen.add(card);
                result.push(card);
            }
        }
        return result;
    }
}
