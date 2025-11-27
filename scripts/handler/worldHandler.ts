import { Vector3, world } from "@minecraft/server";

export class WorldHandler {
    public static get(): WorldHandler {
        return new WorldHandler();
    }

    constructor() {}

    public refresh() {}

    /**
     * Set a dynamic property on the world entity.
     *
     * @param id - The property key.
     * @param value - The property value (boolean | number | string | Vector3).
     */
    public setDynamicProperty(id: string, value?: boolean | number | string | Vector3) {
        world.setDynamicProperty(id, value);
    }

    /**
     * Get a dynamic property from the world, returning a default value if
     * the property is not set.
     *
     * @param id - The property key.
     * @param def - Default value to return when the property is undefined.
     * @returns The property value or the provided default.
     */
    public getDynamicProperty(id: string, def?: boolean | number | string | Vector3): boolean | number | string | Vector3 | undefined {
        const res = world.getDynamicProperty(id);
        if (res !== undefined) return res;
        return def;
    }
}
