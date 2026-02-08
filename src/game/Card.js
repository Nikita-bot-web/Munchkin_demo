/**
 * Card type constants – use these instead of raw strings.
 */
export const CardType = Object.freeze({
    MONSTER:   'monster',
    DOOR:      'door',
    EQUIPMENT: 'equipment',
    SPELL:     'spell',
    TREASURE:  'treasure',
    BUFF:      'buff',
    CLASS:     'class',
    RACE:      'race',
});

/**
 * Card - Represents a single game card.
 *
 * @property {string} type     - One of CardType values
 * @property {string|null} subtype - Equipment sub-category (sword, axe, shield, boots, jacket)
 * @property {string} name
 * @property {number} power
 * @property {string} description
 * @property {number} id       - Unique identifier
 * @property {boolean} equippedThisTurn - Transient flag, reset each turn
 */
let _nextCardId = 1;

export class Card {
    constructor(type, name, power, description, subtype = null, price = null, ) {
        this.type = type;
        this.subtype = subtype;
        this.name = name;
        this.power = power;
        this.description = description;
        this.id = _nextCardId++;
        this.equippedThisTurn = false;
    }

    /** @returns {boolean} */
    get isEquipment() { return this.type === CardType.EQUIPMENT; }

    /** @returns {boolean} */
    get isMonster() { return this.type === CardType.MONSTER; }

    /** @returns {boolean} */
    get isSpell() { return this.type === CardType.SPELL; }

    /** @returns {boolean} */
    get isTreasure() { return this.type === CardType.TREASURE; }
}
