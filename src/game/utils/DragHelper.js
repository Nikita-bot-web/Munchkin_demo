/**
 * DragHelper - Utilities for drag and drop interactions
 * Handles common drag operations, state, and event management
 */
export class DragHelper {
    /**
     * Setup drag events for a card element
     * @param {Phaser.GameObjects.Rectangle} cardRect - Card rectangle object
     * @param {Phaser.Scene} scene - Phaser scene
     * @param {Function} onDragStart - Callback on drag start
     * @param {Function} onDrag - Callback while dragging
     * @param {Function} onDragEnd - Callback on drag end
     */
    static setupCardDrag(cardRect, scene, onDragStart, onDrag, onDragEnd) {
        scene.input.setDraggable(cardRect);

        cardRect.on('dragstart', onDragStart);
        cardRect.on('drag', onDrag);
        cardRect.on('dragend', onDragEnd);
    }

    /**
     * Return card to original position after failed drag
     * @param {Phaser.GameObjects.Rectangle} cardRect - Card to return
     */
    static returnCardToOriginal(cardRect) {
        cardRect.x = cardRect.originalX;
        cardRect.y = cardRect.originalY;
        cardRect.setScale(1);
        cardRect.setDepth(1);

        // Return text elements
        if (cardRect.textElements) {
            cardRect.textElements.forEach(text => {
                text.x = cardRect.originalX;
                text.y = cardRect.originalY + (text.offsetY || 0);
                text.setDepth(1);
            });
        }
    }

    /**
     * Update card and its text during drag
     * @param {Phaser.GameObjects.Rectangle} cardRect - Card to update
     * @param {Object} pointer - Pointer object with x, y
     */
    static moveCardDuringDrag(cardRect, pointer) {
        cardRect.x = pointer.x;
        cardRect.y = pointer.y;

        if (cardRect.textElements) {
            cardRect.textElements.forEach(text => {
                text.x = pointer.x;
                text.y = pointer.y + (text.offsetY || 0);
            });
        }
    }

    /**
     * Scale card on drag start
     * @param {Phaser.GameObjects.Rectangle} cardRect - Card to scale
     */
    static onDragStartScale(cardRect) {
        cardRect.setScale(1.05);
        cardRect.setDepth(10);

        if (cardRect.textElements) {
            cardRect.textElements.forEach(text => text.setDepth(11));
        }
    }

    /**
     * Add hover effect to card
     * @param {Phaser.GameObjects.Rectangle} cardRect - Card
     * @param {boolean} isHovering - Whether hovering
     */
    static setHoverScale(cardRect, isHovering) {
        if (!cardRect.isDragging) {
            cardRect.setScale(isHovering ? 1.1 : 1);
        }
    }
}
