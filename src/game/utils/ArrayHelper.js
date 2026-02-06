/**
 * ArrayHelper - Utility functions for array operations
 * Used across managers for common array manipulations
 *
 * @example
 *   ArrayHelper.removeFirst(arr, item)    // removes first occurrence
 *   ArrayHelper.removeAtIndex(arr, 2)     // removes by index
 *   ArrayHelper.findByProperty(arr, 'id', 5)  // find by property match
 */
export class ArrayHelper {
    /**
     * Remove the first occurrence of an item from an array (mutates)
     * @param {Array} array
     * @param {*} item
     * @returns {boolean} true if removed
     */
    static removeFirst(array, item) {
        const index = array.indexOf(item);
        if (index === -1) return false;
        array.splice(index, 1);
        return true;
    }

    /**
     * Remove item at a specific index (mutates)
     * @param {Array} array
     * @param {number} index
     * @returns {*} the removed item, or undefined
     */
    static removeAtIndex(array, index) {
        if (index < 0 || index >= array.length) return undefined;
        return array.splice(index, 1)[0];
    }

    /**
     * Find the first element whose property matches a value
     * @param {Array} array
     * @param {string} property
     * @param {*} value
     * @returns {*} the found element or undefined
     */
    static findByProperty(array, property, value) {
        return array.find(item => item[property] === value);
    }

    /**
     * Return unique items from an array, using a key function for identity
     * @param {Array} array
     * @param {Function} keyFn - returns a key for each item
     * @returns {Array}
     */
    static uniqueBy(array, keyFn) {
        const seen = new Set();
        return array.filter(item => {
            const key = keyFn(item);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    /**
     * Shuffle array in place (Fisher-Yates)
     * @param {Array} array
     * @returns {Array} same array, shuffled
     */
    static shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    /**
     * Draw a random element from an array and remove it
     * @param {Array} array
     * @returns {*} the drawn element, or null if empty
     */
    static drawRandom(array) {
        if (array.length === 0) return null;
        const index = Math.floor(Math.random() * array.length);
        return array.splice(index, 1)[0];
    }
}
