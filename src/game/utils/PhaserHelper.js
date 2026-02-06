/**
 * PhaserHelper - Reusable wrappers around common Phaser operations
 *
 * Provides factory methods for text, rectangles, interactive elements,
 * and hover effects so every file doesn't re-invent the same boilerplate.
 *
 * @example
 *   const rect = PhaserHelper.createRect(scene, 100, 200, 80, 40, 0xff0000);
 *   PhaserHelper.addHoverEffect(rect, 0xff0000, 0xff6666);
 */
export class PhaserHelper {
    /**
     * Create a rectangle game object
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     * @param {number} color
     * @param {Object} [options]
     * @param {number} [options.strokeWidth]
     * @param {number} [options.strokeColor]
     * @param {number} [options.depth=0]
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createRect(scene, x, y, w, h, color, options = {}) {
        const rect = scene.add.rectangle(x, y, w, h, color);
        if (options.strokeWidth) {
            rect.setStrokeStyle(options.strokeWidth, options.strokeColor ?? 0xffffff);
        }
        rect.setDepth(options.depth ?? 0);
        return rect;
    }

    /**
     * Create a text game object
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {string} content
     * @param {Object} style - Phaser text style
     * @param {Object} [options]
     * @param {number} [options.depth=1]
     * @param {boolean} [options.center=true]
     * @returns {Phaser.GameObjects.Text}
     */
    static createText(scene, x, y, content, style, options = {}) {
        const text = scene.add.text(x, y, content, style);
        if (options.center !== false) text.setOrigin(0.5);
        text.setDepth(options.depth ?? 1);
        return text;
    }

    /**
     * Add standard hover colour swap to a rectangle
     * @param {Phaser.GameObjects.Rectangle} rect
     * @param {number} normalColor
     * @param {number} hoverColor
     */
    static addHoverEffect(rect, normalColor, hoverColor) {
        rect.on('pointerover', () => rect.setFillStyle(hoverColor));
        rect.on('pointerout', () => rect.setFillStyle(normalColor));
    }

    /**
     * Add scale hover effect
     * @param {Phaser.GameObjects.GameObject} obj
     * @param {number} [hoverScale=1.1]
     */
    static addScaleHover(obj, hoverScale = 1.1) {
        obj.on('pointerover', () => { if (!obj.isDragging) obj.setScale(hoverScale); });
        obj.on('pointerout', () => { if (!obj.isDragging) obj.setScale(1); });
    }

    /**
     * Make a rectangle interactive with a hand cursor
     * @param {Phaser.GameObjects.Rectangle} rect
     * @param {Object} [options]
     * @param {boolean} [options.draggable=false]
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static makeInteractive(rect, options = {}) {
        rect.setInteractive({
            useHandCursor: true,
            draggable: options.draggable ?? false,
        });
        return rect;
    }

    /**
     * Set depth on a game object and all of its textElements
     * @param {Phaser.GameObjects.GameObject} obj
     * @param {number} depth
     */
    static setDepthWithText(obj, depth) {
        obj.setDepth(depth);
        if (obj.textElements) {
            obj.textElements.forEach(t => t.setDepth(depth + 1));
        }
    }
}
