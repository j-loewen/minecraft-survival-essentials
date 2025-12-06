import { Container, ContainerSlot, EntityComponentTypes, EquipmentSlot, ItemStack, ItemType, Player } from "@minecraft/server";

export enum InventorySearchMode {
    Include = "include",
    Exclude = "exclude"
}

/**
 * InventoryHandler - convenience wrapper around the player's inventory
 * container. Provides helpers for accessing slots, swapping items, and
 * adding items programmatically.
 */
export class InventoryHandler {
    private _container: Container;

    /**
     * The size of the inventory container.
     *
     * @returns {number}
     */
    public get size(): number {
        return this._container.size;
    }

    public get weight(): number {
        return this._container.weight;
    }

    public get emptySlotsCount(): number {
        return this._container.emptySlotsCount;
    }

    /**
     * Create an InventoryHandler for the given player.
     *
     * @param player - The Player whose inventory will be wrapped.
     * @param slot - A default equipment slot reference (unused by most methods).
     */
    constructor(container: Container) {
        this._container = container;
    }

    /**
     * Swap items between two slots within the player's container.
     *
     * @param fromSlot - First slot index.
     * @param toSlot - Second slot index.
     */
    public swap(fromSlot: number, toSlot: number, container: Container = this._container) {
        this._container.swapItems(fromSlot, toSlot, container);
    }

    public move(fromSlot: number, toSlot: number, container: Container = this._container) {
        this._container.moveItem(fromSlot, toSlot, container);
    }

    public transfer(fromSlot: number, container: Container = this._container) {
        this._container.transferItem(fromSlot, container);
    }

    /**
     * Add an item to a container.
     *
     * @param itemType - Item type identifier or ItemType instance.
     * @param amount - Number of items to add (default 1).
     */
    public add(itemType: string | ItemType | ItemStack, amount: number = 1) {
        if (itemType instanceof ItemStack) {
            this._container.addItem(itemType);

            return;
        }

        this._container.addItem(new ItemStack(itemType, amount));
    }

    /**
     * Remove a specified amount of an item from a container.
     *
     * @param itemType - Item type identifier or ItemType instance.
     * @param amount - Number of items to remove (default 1).
     * @param slots - Whether to only remove the item from the hotbar.
     * @param mode - Whether to include or exclude the given slots (default Include).
     * @returns True if the item was successfully removed, false otherwise.
     */
    public remove(itemType: string | ItemType, amount: number = 1, slots: number[] = [], mode: InventorySearchMode = InventorySearchMode.Include): boolean {
        const slot = this.find(itemType, slots, mode);
        if (!slot) return false;

        let stack = this._container.getItem(slot);
        if (!stack) return false;
        if (stack.amount < amount) return false;

        if (stack.amount <= amount) {
            stack = undefined;
        } else {
            stack.amount -= amount;
        }

        this.set(slot, stack);

        return true;
    }

    public clear() {
        this._container.clearAll();
    }

    public contains(itemType: string | ItemType | ItemStack) {
        if (itemType instanceof ItemStack) {
            return this._container.contains(itemType);
        }

        return this._container.contains(new ItemStack(itemType, 1));
    }

    public find(itemType: string | ItemType, slots: number[] = [], mode: InventorySearchMode = InventorySearchMode.Include): number | undefined {
        for (let idx = 0; idx < (this.size || 36); idx++) {
            if (mode === InventorySearchMode.Include && slots.length > 0 && !slots.includes(idx)) continue;
            if (mode === InventorySearchMode.Exclude && slots.length > 0 && slots.includes(idx)) continue;

            const stack = this.get(idx);
            if (!stack || stack.type.id !== (itemType instanceof ItemType ? itemType.id : itemType)) continue;

            return idx;
        }

        return undefined;
    }

    public get(slot: number): ItemStack | undefined {
        if (!slot) return undefined;

        let stack = this._container.getItem(slot);
        if (!stack) return undefined;

        return stack;
    }

    public set(slot: number, itemType: string | ItemType | ItemStack | undefined, amount: number = 1) {
        if (itemType === undefined || itemType instanceof ItemStack) {
            this._container.setItem(slot, itemType);

            return;
        }

        this._container.setItem(slot, new ItemStack(itemType, amount));
    }
}
