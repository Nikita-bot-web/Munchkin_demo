/**
 * CardColorManager - Color definitions for cards
 * Moved here so CardRenderer can use it
 */

export const CardColorScheme = {
    type: {
        'monster': 0xff0000,    // Red for monsters
        'equipment': 0x0066ff,  // Blue for equipment
        'spell': 0x9900ff,      // Purple for spells
        'treasure': 0xffdd00    // Yellow for treasures
    },

    subtype: {
        'sword': 0x6688ff,      // Light blue for one-hand weapons
        'axe': 0xff6600,        // Orange for two-hand weapons
        'shield': 0x00ff99,     // Green for shields
        'boots': 0xff00ff,      // Magenta for footwear
        'jacket': 0xffcc00      // Gold for armor
    }
};

/**
 * Get color for a card
 * @param {Card} card
 * @returns {number}
 */
export function getCardColor(card) {
    if (card.subtype && CardColorScheme.subtype[card.subtype]) {
        return CardColorScheme.subtype[card.subtype];
    }
    return CardColorScheme.type[card.type] || 0xffffff;
}
