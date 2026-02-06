/**
 * EquipmentTypes - Defines equipment type configurations
 * Separates equipment into categories (light/heavy) and defines their slot requirements
 */

export const EQUIPMENT_CATEGORY = {
    LIGHT_WEAPON: 'light_weapon',
    HEAVY_WEAPON: 'heavy_weapon',
    ARMOR: 'armor',
    FOOTWEAR: 'footwear'
};

/**
 * Equipment type definitions
 * Each type specifies:
 * - category: The equipment category
 * - slotsRequired: Number of hand slots required (1 or 2)
 * - canStack: Can equip multiple in different hands (true for light, false for heavy)
 */
export const EQUIPMENT_TYPES = {
    // Light weapons (single-hand)
    sword: {
        name: 'Sword',
        category: EQUIPMENT_CATEGORY.LIGHT_WEAPON,
        slotsRequired: 1,
        canStack: true
    },
    shield: {
        name: 'Shield',
        category: EQUIPMENT_CATEGORY.LIGHT_WEAPON,
        slotsRequired: 1,
        canStack: true
    },
    
    // Heavy weapons (two-hand)
    axe: {
        name: 'Axe',
        category: EQUIPMENT_CATEGORY.HEAVY_WEAPON,
        slotsRequired: 2,
        canStack: false
    },
    
    // Armor
    jacket: {
        name: 'Jacket',
        category: EQUIPMENT_CATEGORY.ARMOR,
        slotsRequired: 0,
        canStack: false
    },
    
    // Footwear
    boots: {
        name: 'Boots',
        category: EQUIPMENT_CATEGORY.FOOTWEAR,
        slotsRequired: 0,
        canStack: false
    }
};

/**
 * Helper function to get equipment type info
 * @param {string} equipmentSubtype - The subtype string (e.g., 'sword', 'axe')
 * @returns {Object|null} - Equipment type info or null
 */
export function getEquipmentTypeInfo(equipmentSubtype) {
    return EQUIPMENT_TYPES[equipmentSubtype] || null;
}

/**
 * Check if equipment is a light weapon
 * @param {string} equipmentSubtype
 * @returns {boolean}
 */
export function isLightWeapon(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.category === EQUIPMENT_CATEGORY.LIGHT_WEAPON;
}

/**
 * Check if equipment is a heavy weapon
 * @param {string} equipmentSubtype
 * @returns {boolean}
 */
export function isHeavyWeapon(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.category === EQUIPMENT_CATEGORY.HEAVY_WEAPON;
}

/**
 * Check if equipment is armor
 * @param {string} equipmentSubtype
 * @returns {boolean}
 */
export function isArmor(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.category === EQUIPMENT_CATEGORY.ARMOR;
}

/**
 * Check if equipment is footwear
 * @param {string} equipmentSubtype
 * @returns {boolean}
 */
export function isFootwear(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.category === EQUIPMENT_CATEGORY.FOOTWEAR;
}

/**
 * Check if equipment uses hand slots
 * @param {string} equipmentSubtype
 * @returns {boolean}
 */
export function usesHandSlots(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.slotsRequired > 0;
}

/**
 * Get number of hand slots required
 * @param {string} equipmentSubtype
 * @returns {number}
 */
export function getSlotsRequired(equipmentSubtype) {
    const info = getEquipmentTypeInfo(equipmentSubtype);
    return info?.slotsRequired || 0;
}
