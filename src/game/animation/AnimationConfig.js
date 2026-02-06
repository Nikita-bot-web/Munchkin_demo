/**
 * Animation configuration constants
 * Centralized settings for all card animations
 */
export const AnimationConfig = {
    // Card stacking animation
    STACK: {
        DURATION: 800,
        EASE: 'Power2.easeInOut',
        CARD_DELAY: 100,
        OFFSET_RANGE: 15,
        SCALE_DECREASE: 0.02,
        ROTATION_RANGE: 0.3
    },

    // Card fade/removal animation
    FADE: {
        DURATION: 500,
        EASE: 'Power2.easeIn',
        DELAY: 50,
        FINAL_SCALE: 0.5,
        FINAL_ALPHA: 0
    },

    // Card movement animation
    MOVE: {
        DURATION: 400,
        EASE: 'Power2.easeInOut'
    },

    // Drag scale effects
    DRAG: {
        START_SCALE: 1.05,
        HOVER_SCALE: 1.1,
        NORMAL_SCALE: 1
    }
};
