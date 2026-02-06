/**
 * ButtonFactory - Creates UI buttons with consistent styling and behavior
 */
import { ButtonStyles, ButtonPositions } from './ButtonStyles.js';

export class ButtonFactory {
    /**
     * Create a button with hover effects
     * @param {Phaser.Scene} scene - Phaser scene
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} width - Button width
     * @param {number} height - Button height
     * @param {number} normalColor - Normal state color
     * @param {number} hoverColor - Hover state color
     * @param {string} label - Button label text
     * @param {Function} onClick - Callback on click
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createButton(scene, x, y, width, height, normalColor, hoverColor, label, onClick) {
        const button = scene.add.rectangle(x, y, width, height, normalColor);
        button.setInteractive({ useHandCursor: true });

        // Add text label
        const textObj = scene.add.text(x, y, label, {
            fontSize: '12px',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        // Hover effects
        button.on('pointerover', () => {
            button.setFillStyle(hoverColor);
        });

        button.on('pointerout', () => {
            button.setFillStyle(normalColor);
        });

        // Click handler
        button.on('pointerdown', onClick);

        return button;
    }

    /**
     * Create the menu button
     * @param {Phaser.Scene} scene
     * @param {Function} onClick
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createMenuButton(scene, onClick) {
        const style = ButtonStyles.MENU;
        const pos = ButtonPositions.MENU;
        return this.createButton(
            scene, pos.x, pos.y, style.width, style.height,
            style.normalColor, style.hoverColor, style.label, onClick
        );
    }

    /**
     * Create the restart button
     * @param {Phaser.Scene} scene
     * @param {Function} onClick
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createRestartButton(scene, onClick) {
        const style = ButtonStyles.RESTART;
        const pos = ButtonPositions.RESTART;
        return this.createButton(
            scene, pos.x, pos.y, style.width, style.height,
            style.normalColor, style.hoverColor, style.label, onClick
        );
    }

    /**
     * Create draw card button (styled like card back)
     * @param {Phaser.Scene} scene
     * @param {Function} onClick
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createDrawCardButton(scene, onClick) {
        const style = ButtonStyles.DRAW;
        const pos = ButtonPositions.DRAW;

        const button = scene.add.rectangle(pos.x, pos.y, style.width, style.height, style.normalColor);
        button.setStrokeStyle(style.strokeWidth, style.strokeColor);
        button.setInteractive({ useHandCursor: true });

        // Add decorative pattern
        scene.add.text(pos.x, pos.y - 50, '✦', {
            fontSize: '24px',
            fill: '#0066ff',
            align: 'center'
        }).setOrigin(0.5).setDepth(1);

        scene.add.text(pos.x, pos.y, '?', {
            fontSize: '48px',
            fill: '#0066ff',
            align: 'center'
        }).setOrigin(0.5).setDepth(1);

        scene.add.text(pos.x, pos.y + 50, '✦', {
            fontSize: '24px',
            fill: '#0066ff',
            align: 'center'
        }).setOrigin(0.5).setDepth(1);

        scene.add.text(pos.x, pos.y + 75, style.label, {
            fontSize: '10px',
            fill: '#0066ff',
            align: 'center'
        }).setOrigin(0.5).setDepth(1);

        // Hover effects
        button.on('pointerover', () => {
            button.setFillStyle(style.hoverColor);
            button.setScale(style.scale);
        });

        button.on('pointerout', () => {
            button.setFillStyle(style.normalColor);
            button.setScale(1);
        });

        button.on('pointerdown', onClick);

        return button;
    }

    /**
     * Create end turn button
     * @param {Phaser.Scene} scene
     * @param {Function} onClick
     * @returns {Phaser.GameObjects.Rectangle}
     */
    static createEndTurnButton(scene, onClick) {
        const style = ButtonStyles.END_TURN;
        const pos = ButtonPositions.END_TURN;

        const button = scene.add.rectangle(pos.x, pos.y, style.width, style.height, style.normalColor);
        button.setStrokeStyle(style.strokeWidth, style.strokeColor);
        button.setInteractive({ useHandCursor: true });

        scene.add.text(pos.x, pos.y, style.label, {
            fontSize: '14px',
            fill: style.textColor,
            align: 'center',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(1);

        // Hover effects
        button.on('pointerover', () => {
            button.setFillStyle(style.hoverColor);
        });

        button.on('pointerout', () => {
            button.setFillStyle(style.normalColor);
        });

        button.on('pointerdown', onClick);

        return button;
    }
}
