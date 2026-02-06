/**
 * GeometryHelper - Utilities for geometric calculations and bounds checking
 * Helps detect drop zones, areas, and positions
 */
export class GeometryHelper {
    /**
     * Check if point is within rectangular bounds
     * @param {number} pointX - Point X coordinate
     * @param {number} pointY - Point Y coordinate
     * @param {number} boundsX - Bounds center X
     * @param {number} boundsY - Bounds center Y
     * @param {number} boundsWidth - Bounds width
     * @param {number} boundsHeight - Bounds height
     * @returns {boolean}
     */
    static isPointInBounds(pointX, pointY, boundsX, boundsY, boundsWidth, boundsHeight) {
        return (
            pointX > (boundsX - boundsWidth / 2) &&
            pointX < (boundsX + boundsWidth / 2) &&
            pointY > (boundsY - boundsHeight / 2) &&
            pointY < (boundsY + boundsHeight / 2)
        );
    }

    /**
     * Check if point is in play area
     * @param {number} pointX
     * @param {number} pointY
     * @param {Object} playArea - Play area object with x, y, width, height
     * @returns {boolean}
     */
    static isInPlayArea(pointX, pointY, playArea) {
        return this.isPointInBounds(pointX, pointY, playArea.x, playArea.y, playArea.width, playArea.height);
    }

    /**
     * Check if point is in hand area (bottom of screen)
     * @param {number} pointY
     * @param {number} canvasHeight - Canvas height
     * @param {number} handAreaPadding - Padding from bottom (default 250)
     * @returns {boolean}
     */
    static isInHandArea(pointY, canvasHeight, handAreaPadding = 250) {
        return pointY > (canvasHeight - handAreaPadding);
    }

    /**
     * Check if point is in character area (right side)
     * @param {number} pointX
     * @param {number} characterAreaX - Character area threshold (default 1000)
     * @returns {boolean}
     */
    static isInCharacterArea(pointX, characterAreaX = 1000) {
        return pointX > characterAreaX;
    }

    /**
     * Calculate card position in hand row
     * @param {number} index - Card index
     * @param {number} startX - Starting X position
     * @param {number} spacing - Space between cards
     * @param {number} baseY - Y position
     * @returns {Object} - {x, y}
     */
    static calculateHandCardPosition(index, startX, spacing, baseY) {
        return {
            x: startX + (index * spacing),
            y: baseY
        };
    }
}
