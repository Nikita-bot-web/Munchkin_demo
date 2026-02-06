// EquipmentSlot class - Represents a single equipment slot on the character
import { getSlotsRequired } from './EquipmentTypes.js';

export class EquipmentSlot {
    constructor(slotType) {
        this.slotType = slotType; // 'left-hand', 'right-hand', 'footwear', 'armor'
        this.equippedCard = null; // The card currently in this slot
        this.graphicsElement = null; // Phaser graphics for this slot
        this.textElements = []; // Phaser text elements for equipment name/power
    }

    /**
     * Check if an equipment card can be equipped in this slot
     * @param {Card} card - The equipment card to check
     * @param {Character} character - The character reference to check conflicts
     * @returns {boolean} - True if card can be equipped
     */
    canEquip(card, character) {
        // Early exit: Check if card is an equipment type
        if (card.type !== 'equipment') return false;
        
        // Early exit: Check if slot is already occupied
        if (this.equippedCard !== null) return false;

        // Check if this subtype is valid for this slot type
        return this._isValidEquipment(card.subtype, character);
    }

    /**
     * Check if a subtype is valid for this slot and handle conflicts
     * @private
     */
    _isValidEquipment(subtype, character) {
        const validSubtypes = this._getValidSubtypesForSlot();
        
        if (!validSubtypes.includes(subtype)) {
            return false;
        }

        // For hand slots, check for conflicts with existing equipment
        if (this._isHandSlot()) {
            return !character.hasConflictingEquipment(subtype, this.slotType);
        }

        return true;
    }

    /**
     * Get valid subtypes that can be equipped in this slot
     * @private
     * @returns {string[]} - Array of valid subtypes
     */
    _getValidSubtypesForSlot() {
        const subtypeMap = {
            'left-hand': ['sword', 'axe', 'shield'],
            'right-hand': ['sword', 'axe', 'shield'],
            'footwear': ['boots'],
            'armor': ['jacket']
        };
        return subtypeMap[this.slotType] || [];
    }

    /**
     * Check if this is a hand slot
     * @private
     * @returns {boolean}
     */
    _isHandSlot() {
        return this.slotType === 'left-hand' || this.slotType === 'right-hand';
    }

    /**
     * Equip a card to this slot
     * @param {Card} card - The equipment card to equip
     */
    equip(card) {
        this.equippedCard = card;
    }

    /**
     * Unequip the current card
     * @returns {Card} - The unequipped card, or null if empty
     */
    unequip() {
        const card = this.equippedCard;
        this.equippedCard = null;
        return card;
    }

    /**
     * Check if this slot is occupied
     * @returns {boolean}
     */
    isOccupied() {
        return this.equippedCard !== null;
    }

    /**
     * Get the power bonus from equipped item
     * @returns {number}
     */
    getPower() {
        return this.equippedCard ? this.equippedCard.power : 0;
    }
}
