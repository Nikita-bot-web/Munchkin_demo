/**
 * PlayAreaRenderer - Creates and manages the play area visuals
 */
export class PlayAreaRenderer {
    /**
     * Create the play area (center of screen where cards are dragged)
     * @param {Phaser.Scene} scene
     * @returns {Object} - Play area bounds {x, y, width, height}
     */
    static createPlayArea(scene) {
        const tableRect = scene.add.rectangle(630, 250, 1000, 350, 0x1a4d1a);
        tableRect.setStrokeStyle(3, 0x00ff00);
        tableRect.setDepth(0);

        // Add instructional text
        scene.add.text(630, 120, 'PLAY AREA - Drag cards here', {
            fontSize: '14px',
            fill: '#00ff00',
            align: 'center'
        }).setOrigin(0.5);

        // Return bounds object for collision detection
        return {
            x: 630,
            y: 250,
            width: 1000,
            height: 350
        };
    }
}
