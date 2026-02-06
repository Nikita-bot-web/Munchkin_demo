/**
 * CardAnimator – all card animation & effects.
 *
 * Emits (via scene.events):
 *   GameEvents.ANIM_STACK_DONE
 *   GameEvents.ANIM_FADE_DONE
 *   GameEvents.ANIM_MOVE_DONE (cardRect)
 */
import { AnimationConfig } from './AnimationConfig.js';
import { GameEvents } from '../utils/EventHelper.js';

export class CardAnimator {
    constructor(scene) {
        this.scene = scene;
    }

    // ── Stacking animation ─────────────────────────────────

    /**
     * Animate cards stacking in the centre of the play area.
     * @param {Card[]} playedCards
     * @param {Phaser.GameObjects.Rectangle[]} cardElements
     * @param {Object} playArea
     */
    stackCardsWithPhysics(playedCards, cardElements, playArea) {
        const cfg = AnimationConfig.STACK;
        let completed = 0;

        playedCards.forEach((card, i) => {
            const cardRect = cardElements.find(e => e.card === card && e.width > 50);
            if (!cardRect) return;

            const texts  = cardRect.textElements ?? [];
            const finalX = playArea.x + (Math.random() - 0.5) * cfg.OFFSET_RANGE;
            const finalY = playArea.y + (Math.random() - 0.5) * cfg.OFFSET_RANGE;
            const delay  = i * cfg.CARD_DELAY;

            // Position tween
            this.scene.tweens.add({
                targets: [cardRect, ...texts],
                x: finalX, y: finalY,
                duration: cfg.DURATION, ease: cfg.EASE, delay,
                onComplete: () => {
                    completed++;
                    if (completed === playedCards.length) {
                        this.scene.events.emit(GameEvents.ANIM_STACK_DONE);
                    }
                },
            });

            // Rotation + scale on the rect only
            this.scene.tweens.add({
                targets: cardRect,
                rotation: (Math.random() - 0.5) * cfg.ROTATION_RANGE,
                scale: 1 - i * cfg.SCALE_DECREASE,
                duration: cfg.DURATION, ease: cfg.EASE, delay,
            });
        });
    }

    // ── Fade-out animation ─────────────────────────────────

    /**
     * Fade out and destroy non-equipped card elements.
     * @param {Phaser.GameObjects.GameObject[]} elements
     * @param {Card[]} _cardsToRemove
     * @param {Card[]} equippedCards
     */
    fadeOutCards(elements, _cardsToRemove, equippedCards) {
        const cfg = AnimationConfig.FADE;
        let completed = 0;

        elements.forEach((el, i) => {
            if (el.card && equippedCards.includes(el.card)) return; // skip equipped

            this._fadeElement(el, cfg, i, () => {
                completed++;
                if (completed >= elements.length) {
                    this.scene.events.emit(GameEvents.ANIM_FADE_DONE);
                }
            });
        });
    }

    /**
     * Unified fade tween – works for both Rectangle and Text.
     * @private
     */
    _fadeElement(el, cfg, index, onDone) {
        const props = { alpha: cfg.FINAL_ALPHA, duration: cfg.DURATION, ease: cfg.EASE, delay: index * cfg.DELAY };

        // Rectangles also scale down
        if (el instanceof Phaser.GameObjects.Rectangle) {
            props.scale = cfg.FINAL_SCALE;
        }

        this.scene.tweens.add({
            targets: el,
            ...props,
            onComplete: () => { el.destroy(); onDone?.(); },
        });
    }

    // ── Move animation ─────────────────────────────────────

    /**
     * Move a card rect to (targetX, targetY).
     * @param {Phaser.GameObjects.Rectangle} cardRect
     * @param {number} targetX
     * @param {number} targetY
     * @param {Function} [onComplete]
     */
    moveCardTo(cardRect, targetX, targetY, onComplete) {
        const cfg = AnimationConfig.MOVE;
        this.scene.tweens.add({
            targets: cardRect,
            x: targetX, y: targetY,
            duration: cfg.DURATION, ease: cfg.EASE,
            onComplete: () => {
                onComplete?.();
                this.scene.events.emit(GameEvents.ANIM_MOVE_DONE, cardRect);
            },
        });
    }

    /** Shorthand: move card to equipment slot position. */
    moveCardToSlot(cardRect, slotX, slotY) { this.moveCardTo(cardRect, slotX, slotY); }

    // ── Drag helpers (stateless) ───────────────────────────

    /** Apply hover scale (only if not dragging). */
    setHoverEffect(cardRect, isHovering) {
        const scale = isHovering ? AnimationConfig.DRAG.HOVER_SCALE : AnimationConfig.DRAG.NORMAL_SCALE;
        if (!cardRect.isDragging) cardRect.setScale(scale);
    }

    /** Drag-start visual feedback. */
    onDragStartEffect(cardRect) {
        cardRect.setScale(AnimationConfig.DRAG.START_SCALE);
        cardRect.setDepth(10);
        (cardRect.textElements ?? []).forEach(t => t.setDepth(11));
    }

    /** Reset after drag. */
    resetCardScale(cardRect) {
        cardRect.setScale(AnimationConfig.DRAG.NORMAL_SCALE);
        cardRect.setDepth(1);
        (cardRect.textElements ?? []).forEach(t => t.setDepth(1));
    }
}
