import { Card, CardType } from './Card.js';
import { ArrayHelper } from './utils/ArrayHelper.js';

/**
 * Card definition data – single source of truth for all cards in the game.
 * Add new cards here; the Deck constructor reads this automatically.
 *
 * Each entry: [type, name, power, description, subtype?]
 */
const CARD_DEFINITIONS = [
    // Monsters
    [CardType.MONSTER,   'Orc',           3, 'A fearsome warrior'],
    [CardType.MONSTER,   'Dragon',        8, 'The mighty dragon'],
    [CardType.MONSTER,   'Goblin',        1, 'Weak but annoying'],
    [CardType.MONSTER,   'Troll',         5, 'Regenerates'],
    [CardType.MONSTER,   'Vampire',       6, 'Drains life'],

    // Equipment – one-hand weapons (swords)
    [CardType.EQUIPMENT, 'Iron Sword',    2, '+2 Power',            'sword'],
    [CardType.EQUIPMENT, 'Steel Sword',   3, '+3 Power',            'sword'],
    [CardType.EQUIPMENT, 'Wooden Sword',  1, '+1 Power',            'sword'],
    [CardType.EQUIPMENT, 'Gold Sword',    4, '+4 Power',            'sword'],

    // Equipment – two-hand weapons (axes)
    [CardType.EQUIPMENT, 'Battle Axe',    5, '+5 Power (Two-handed)', 'axe'],
    [CardType.EQUIPMENT, 'Wooden Axe',    2, '+2 Power (Two-handed)', 'axe'],
    [CardType.EQUIPMENT, 'Magic Axe',     7, '+7 Power (Two-handed)', 'axe'],

    // Equipment – shields
    [CardType.EQUIPMENT, "Poor Man's Shield", 1, '+1 Defense',      'shield'],
    [CardType.EQUIPMENT, 'Iron Shield',   2, '+2 Defense',          'shield'],
    [CardType.EQUIPMENT, 'Dragon Shield', 4, '+4 Defense',          'shield'],

    // Equipment – boots
    [CardType.EQUIPMENT, 'Leather Boots', 1, '+1 Speed',            'boots'],
    [CardType.EQUIPMENT, 'Iron Boots',    2, '+2 Speed',            'boots'],
    [CardType.EQUIPMENT, 'Winged Boots',  3, '+3 Speed (Fast!)',    'boots'],

    // Equipment – armor
    [CardType.EQUIPMENT, 'Leather Jacket', 2, '+2 Armor',           'jacket'],
    [CardType.EQUIPMENT, 'Cuirass',       3, '+3 Armor',            'jacket'],
    [CardType.EQUIPMENT, 'Mithril Armor', 5, '+5 Armor (Strong!)',  'jacket'],

    // Spells
    [CardType.SPELL,     'Fireball',      3, 'Deals 3 damage'],
    [CardType.SPELL,     'Heal',          0, 'Restore 3 HP'],
    [CardType.SPELL,     'Curse',         0, 'Enemy loses 1 level'],

    // Treasures
    [CardType.TREASURE,  'Gold Coin',     0, 'Worth 100 gold'],
    [CardType.TREASURE,  'Diamond',       0, 'Worth 500 gold'],
    [CardType.TREASURE,  'Magic Ring',    0, 'Worth 300 gold'],
];

/**
 * Deck – holds and manages a collection of Cards.
 *
 * @example
 *   const deck = new Deck();
 *   deck.shuffle();
 *   const card = deck.drawCard();
 */
export class Deck {
    constructor() {
        this.cards = CARD_DEFINITIONS.map(
            ([type, name, power, desc, sub]) => new Card(type, name, power, desc, sub)
        );
    }

    /** @param {Card} card */
    addCard(card) {
        this.cards.push(card);
    }

    /**
     * Draw a random card from the deck (removes it)
     * @returns {Card|null}
     */
    drawCard() {
        return ArrayHelper.drawRandom(this.cards);
    }

    /** Shuffle the deck in-place */
    shuffle() {
        ArrayHelper.shuffle(this.cards);
    }

    /** @returns {number} */
    get remaining() {
        return this.cards.length;
    }

    /** @returns {boolean} */
    get isEmpty() {
        return this.cards.length === 0;
    }
}
