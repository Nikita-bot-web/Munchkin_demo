/**
 * Button styling and configuration constants
 */
export const ButtonStyles = {
    RESTART: {
        width: 80,
        height: 40,
        normalColor: 0x00aa00,
        hoverColor: 0x00ff00,
        textColor: '#ffffff',
        label: 'Restart'
    },

    MENU: {
        width: 60,
        height: 40,
        normalColor: 0xaa0000,
        hoverColor: 0xff0000,
        textColor: '#ffffff',
        label: 'Menu'
    },

    DRAW: {
        width: 120,
        height: 180,
        normalColor: 0x1a3a6b,
        hoverColor: 0x2d5a99,
        strokeColor: 0x0066ff,
        strokeWidth: 2,
        scale: 1.05,
        label: 'DRAW'
    },

    END_TURN: {
        width: 120,
        height: 50,
        normalColor: 0xaa6600,
        hoverColor: 0xff9900,
        strokeColor: 0xff9900,
        strokeWidth: 2,
        textColor: '#ffffff',
        label: 'END TURN'
    }
};

export const ButtonPositions = {
    MENU: { x: 16, y: 100 },
    RESTART: { x: 100, y: 100 },
    DRAW: { x: 80 + (5 * 180), y: 580 },
    END_TURN: { x: 80 + (5 * 180) + 150, y: 580 }
};

export const TextStyles = {
    LEVEL: {
        fontSize: '20px',
        fill: '#00ff00',
        position: { x: 16, y: 16 }
    },
    POWER: {
        fontSize: '20px',
        fill: '#ffff00',
        position: { x: 16, y: 50 }
    },
    DECK: {
        fontSize: '16px',
        fill: '#ffffff',
        align: 'center',
        position: { x: 630, y: 16 }
    }
};
