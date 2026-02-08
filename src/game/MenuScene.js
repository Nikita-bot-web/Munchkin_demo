// Menu Scene
export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    preload() {
    }

    create() {
        // Background
        //width: 1880,
                height: 820,
        this.add.rectangle(930, 410, 1860, 820, 0x0a0a0a);

        // Title
        this.add.text(930, 170, 'MUNCHKIN', {
            fontSize: '64px',
            fill: '#00ff00',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(930, 280, 'Card Game', {
            fontSize: '44px',
            fill: '#ffff00'
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(930, 300, 'Choose an option:', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);

        // New Game Button
        const newGameButton = this.add.rectangle(930, 400, 280, 70, 0x00aa00);
        newGameButton.setInteractive({ useHandCursor: true });
        this.add.text(930, 400, 'Start New Game', {
            fontSize: '20px',
            fill: '#000000',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        newGameButton.on('pointerover', () => {
            newGameButton.setFillStyle(0x00ff00);
        });

        newGameButton.on('pointerout', () => {
            newGameButton.setFillStyle(0x00aa00);
        });

        newGameButton.on('pointerdown', () => {
            this.scene.start('GameScene');
        });

        // Instructions
        this.add.text(930, 550, 'Drag cards to the play area to play them', {
            fontSize: '16px',
            fill: '#aaaaaa',
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(930, 590, 'Press ESC to return to this menu during gameplay', {
            fontSize: '16px',
            fill: '#aaaaaa',
            align: 'center'
        }).setOrigin(0.5);

        // Keyboard shortcut for new game
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('GameScene');
        });
    }

    update() {
    }
}
