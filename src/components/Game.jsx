import React, { useEffect, useRef } from 'react';
import { MenuScene } from '../game/MenuScene';
import { GameScene } from '../game/GameScene';

const Game = () => {
    const gameRef = useRef(null);

    useEffect(() => {
        if (!gameRef.current) {
            // Initialize Phaser game instance with both scenes
            const config = {
                type: Phaser.AUTO,
                width: 1880,
                height: 820,
                parent: 'phaser-game',
                scene: [MenuScene, GameScene],
                backgroundColor: '#2d5016',
                physics: {
                    default: 'arcade',
                    arcade: {
                        gravity: { y: 0 },
                        debug: false
                    }
                }
            };

            window.game = new Phaser.Game(config);
            gameRef.current = window.game;
        }

        return () => {
            // Cleanup Phaser on unmount
            if (gameRef.current) {
                gameRef.current.destroy(true);
                gameRef.current = null;
            }
        };
    }, []);

    return <div id="phaser-game" />;
};

export default Game;
