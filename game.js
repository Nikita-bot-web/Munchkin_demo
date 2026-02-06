// Card class
class Card {
    constructor(type, name, power, description) {
        this.type = type; // 'monster', 'equipment', 'spell', 'treasure'
        this.name = name;
        this.power = power;
        this.description = description;
        this.id = Math.random();
    }
}

// Deck class
class Deck {
    constructor() {
        this.cards = [];
        this.initializeDeck();
    }

    initializeDeck() {
        // Monsters
        this.addCard(new Card('monster', 'Orc', 3, 'A fearsome warrior'));
        this.addCard(new Card('monster', 'Dragon', 8, 'The mighty dragon'));
        this.addCard(new Card('monster', 'Goblin', 1, 'Weak but annoying'));
        this.addCard(new Card('monster', 'Troll', 5, 'Regenerates'));
        this.addCard(new Card('monster', 'Vampire', 6, 'Drains life'));

        // Equipment
        this.addCard(new Card('equipment', 'Sword', 2, '+2 Power'));
        this.addCard(new Card('equipment', 'Shield', 1, '+1 Defense'));
        this.addCard(new Card('equipment', 'Crown', 3, 'You are a King'));
        this.addCard(new Card('equipment', 'Boots', 1, '+1 Speed'));

        // Spells
        this.addCard(new Card('spell', 'Fireball', 3, 'Deals 3 damage'));
        this.addCard(new Card('spell', 'Heal', 0, 'Restore 3 HP'));
        this.addCard(new Card('spell', 'Curse', 0, 'Enemy loses 1 level'));

        // Treasures
        this.addCard(new Card('treasure', 'Gold Coin', 0, 'Worth 100 gold'));
        this.addCard(new Card('treasure', 'Diamond', 0, 'Worth 500 gold'));
        this.addCard(new Card('treasure', 'Magic Ring', 0, 'Worth 300 gold'));
    }

    addCard(card) {
        this.cards.push(card);
    }

    drawCard() {
        if (this.cards.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * this.cards.length);
        return this.cards.splice(randomIndex, 1)[0];
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
}

// Main Game Scene
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.deck = new Deck();
        this.playerHand = [];
        this.playedCards = [];
        this.playerLevel = 1;
        this.playerPower = 0;
    }

    preload() {
    }

    create() {
        // Create graphics for cards
        this.createCardGraphics();

        // Initialize game
        this.deck.shuffle();
        this.drawInitialHand();

        // UI Elements
        this.levelText = this.add.text(16, 16, `Level: ${this.playerLevel}`, {
            fontSize: '20px',
            fill: '#00ff00'
        });

        this.powerText = this.add.text(16, 50, `Power: ${this.playerPower}`, {
            fontSize: '20px',
            fill: '#ffff00'
        });

        this.deckText = this.add.text(400, 16, `Cards in Deck: ${this.deck.cards.length}`, {
            fontSize: '16px',
            fill: '#ffffff',
            align: 'center'
        });

        // Draw button
        this.drawButton = this.add.rectangle(650, 550, 120, 50, 0x0066ff);
        this.drawButton.setInteractive();
        this.add.text(650, 550, 'Draw Card', {
            fontSize: '14px',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        this.drawButton.on('pointerdown', () => this.drawNewCard());

        // Display current hand
        this.displayHand();
    }

    createCardGraphics() {
        this.cardColors = {
            'monster': 0xff0000,
            'equipment': 0x0066ff,
            'spell': 0x9900ff,
            'treasure': 0xffdd00
        };
    }

    drawInitialHand() {
        for (let i = 0; i < 5; i++) {
            const card = this.deck.drawCard();
            if (card) this.playerHand.push(card);
        }
    }

    drawNewCard() {
        if (this.playerHand.length >= 10) {
            alert('Hand full! Max 10 cards');
            return;
        }
        const card = this.deck.drawCard();
        if (card) {
            this.playerHand.push(card);
            this.displayHand();
        } else {
            alert('Deck is empty!');
        }
    }

    displayHand() {
        // Clear previous hand display
        this.children.list.forEach(child => {
            if (child.isCard) {
                child.destroy();
            }
        });

        const startX = 50;
        const spacing = 150;
        const y = 450;

        this.playerHand.forEach((card, index) => {
            const x = startX + (index * spacing);
            if (x > 750) return; // Don't display off-screen cards

            const cardRect = this.add.rectangle(x, y, 120, 180, this.cardColors[card.type]);
            cardRect.setInteractive();
            cardRect.isCard = true;
            cardRect.card = card;
            cardRect.cardIndex = index;

            // Card text
            this.add.text(x, y - 40, card.name, {
                fontSize: '12px',
                fill: '#000000',
                align: 'center',
                wordWrap: { width: 100 }
            }).setOrigin(0.5).setDepth(1);

            this.add.text(x, y, `Pow: ${card.power}`, {
                fontSize: '11px',
                fill: '#000000',
                align: 'center'
            }).setOrigin(0.5).setDepth(1);

            this.add.text(x, y + 30, card.type, {
                fontSize: '9px',
                fill: '#000000',
                align: 'center'
            }).setOrigin(0.5).setDepth(1);

            // Click to play
            cardRect.on('pointerdown', () => this.playCard(card, index));

            // Hover effect
            cardRect.on('pointerover', () => {
                cardRect.setScale(1.1);
            });

            cardRect.on('pointerout', () => {
                cardRect.setScale(1);
            });
        });
    }

    playCard(card, index) {
        this.playerHand.splice(index, 1);
        this.playedCards.push(card);

        // Apply card effects
        if (card.type === 'monster') {
            this.playerPower += card.power;
        } else if (card.type === 'equipment') {
            this.playerPower += card.power;
        } else if (card.type === 'spell') {
            if (card.name === 'Heal') {
                alert('Healing!');
            }
        } else if (card.type === 'treasure') {
            this.playerLevel += 1;
        }

        // Update UI
        this.levelText.setText(`Level: ${this.playerLevel}`);
        this.powerText.setText(`Power: ${this.playerPower}`);
        this.deckText.setText(`Cards in Deck: ${this.deck.cards.length}`);

        console.log(`Played: ${card.name}`);
        this.displayHand();
    }

    update() {
    }
}
