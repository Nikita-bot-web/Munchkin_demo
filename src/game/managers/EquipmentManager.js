/**
 * EquipmentManager - Manages equipment equipping/unequipping from character
 * Handles the interaction between cards and equipment slots
 */
import { isHeavyWeapon } from '../EquipmentTypes.js';

export class EquipmentManager {
    constructor(character) {
        this.character = character;
    }

    /**
     * Try to equip a card to character
     * @param {Card} card - Equipment card to equip
     * @returns {Object|null} - Equipment slot if successful, null if failed
     */
    tryEquipCard(card) {
        if (card.type !== 'equipment') {
            console.warn('Only equipment cards can be equipped');
            return null;
        }

        const equipmentSlot = this.character.tryEquip(card);
        
        if (equipmentSlot) {
            console.log(`Equipped: ${card.name}`);
            return equipmentSlot;
        } else {
            console.warn(`Cannot equip: ${card.name} - Check for slot conflicts`);
            return null;
        }
    }

    /**
     * Unequip a card from a specific slot
     * Uses Character.unequipFromSlot to properly handle heavy weapons
     * @param {string} slotKey - Equipment slot key
     * @returns {Card|null} - Unequipped card or null
     */
    unequipFromSlot(slotKey) {
        const slot = this.character.slots[slotKey];
        if (!slot || !slot.isOccupied()) {
            console.warn(`Cannot unequip from slot: ${slotKey}`);
            return null;
        }

        const card = this.character.unequipFromSlot(slot);
        if (card) {
            console.log(`Unequipped: ${card.name}`);
        }
        return card;
    }

    /**
     * Get all equipped cards
     * @returns {Card[]}
     */
    getEquippedCards() {
        return this.character.getEquippedCards();
    }

    /**
     * Get total power from all equipment
     * @returns {number}
     */
    getEquipmentPower() {
        return this.character.getEquipmentPower();
    }

    /**
     * Check if a card is equipped
     * @param {Card} card
     * @returns {boolean}
     */
    isCardEquipped(card) {
        return this.getEquippedCards().includes(card);
    }

    /**
     * Clear all equipment from character
     */
    clearAllEquipment() {
        this.character.clearEquipment();
    }

    /**
     * Get slot by key
     * @param {string} slotKey
     * @returns {Object|null}
     */
    getSlot(slotKey) {
        return this.character.slots[slotKey] || null;
    }

    /**
     * Get all slots
     * @returns {Object}
     */
    getAllSlots() {
        return this.character.slots;
    }
}

