import { Vector3 } from "@minecraft/server";

/**
 * Helper - utility functions used across skillstones handlers.
 *
 * Included helpers provide random integer generation, selecting values by
 * weighted percentage chances, and computing fortune-based drop amounts.
 */
export abstract class Helper {
    /**
     * Return a uniformly-distributed random integer between min and max (inclusive).
     * The method will ceil the provided `min` and floor the provided `max` before
     * computing the random value.
     *
     * @param min - Inclusive lower bound. Will be rounded up with Math.ceil.
     * @param max - Inclusive upper bound. Will be rounded down with Math.floor.
     * @returns A random integer n such that min <= n <= max.
     */
    static getRandomInt(min: number, max: number): number {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Select a value from an array of chance entries.
     *
     * The function iterates the provided `chances` array in order and performs a
     * high-resolution random roll between 1 and 100000. Each entry's `percent`
     * value is scaled by 1000 to compare against the roll, allowing fractional
     * percentage probabilities (e.g. 0.5%). The first matching entry's `value`
     * is returned. If no entry matches, the `def` fallback is returned.
     *
     * @param def - Default value to return when no chance entry matches.
     * @param chances - Array of chance entries. Each entry must have:
     *   - percent: number (0-100) representing the percentage chance for this entry
     *   - value: number value to return when the entry matches
     * @returns The matched entry's `value`, or `def` if none match.
     */
    static getValueByChance(def: number, chances: { percent: number; value: number }[]): number {
        for (const chance of chances) {
            const r = Helper.getRandomInt(1, 100000);

            if (r <= chance.percent * 1000) {
                return chance.value;
            }
        }

        return def;
    }

    /**
     * Calculate the resulting amount when the Fortune enchantment is applied.
     *
     * This function implements the standard Minecraft-style Fortune behavior used
     * by the project: depending on the `fortune` level, it uses `getValueByChance`
     * with pre-defined percentage breakdowns to determine a multiplier for `base`.
     *
     * Behavior summary:
     * - fortune <= 0: returns `base` (no modification)
     * - fortune === 1: 33% chance to multiply by 2
     * - fortune === 2: 25% chance to multiply by 2, 25% chance to multiply by 3
     * - fortune >= 3: 20% chance each to multiply by 2, 3, or 4
     *
     * @param base - The base amount (e.g., base drops) to be modified by fortune.
     * @param fortune - The fortune level (integer). Typical values: 0, 1, 2, 3.
     * @returns The modified amount after applying fortune multipliers.
     */
    static calculateFortuneAmount(base: number, fortune: number): number {
        if (fortune <= 0) return base;

        if (fortune === 1) {
            return base * Helper.getValueByChance(1, [{ percent: 33, value: 2 }]);
        } else if (fortune === 2) {
            return (
                base *
                Helper.getValueByChance(1, [
                    { percent: 25, value: 2 },
                    { percent: 25, value: 3 }
                ])
            );
        } else if (fortune >= 3) {
            return (
                base *
                Helper.getValueByChance(1, [
                    { percent: 20, value: 2 },
                    { percent: 20, value: 3 },
                    { percent: 20, value: 4 }
                ])
            );
        }

        return base;
    }

    /**
     * Normalize a view direction vector to the nearest axis-aligned direction.
     * @param viewDirection - The original view direction vector.
     * @returns A new Vector3 representing the normalized direction.
     */
    static normalizeViewDirection(viewDirection: Vector3): Vector3 {
        // Find the component with the largest absolute value
        const absX = Math.abs(viewDirection.x);
        const absY = Math.abs(viewDirection.y);
        const absZ = Math.abs(viewDirection.z);

        // Create a new normalized vector
        const normalized = { x: 0, y: 0, z: 0 };

        // Set the largest component to -1 or 1 based on its original sign
        if (absX >= absY && absX >= absZ) {
            normalized.x = viewDirection.x > 0 ? 1 : -1;
        } else if (absY >= absX && absY >= absZ) {
            normalized.y = viewDirection.y > 0 ? 1 : -1;
        } else {
            normalized.z = viewDirection.z > 0 ? 1 : -1;
        }

        return normalized;
    }
}
