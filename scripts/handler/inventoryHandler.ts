import { Container, ContainerSlot, EntityComponentTypes, EquipmentSlot, ItemStack, ItemType, Player } from "@minecraft/server";

/**
 * InventoryHandler - convenience wrapper around the player's inventory
 * container. Provides helpers for accessing slots, swapping items, and
 * adding items programmatically.
 */
export class InventoryHandler {
    private _player: Player;
    public readonly slot: EquipmentSlot = EquipmentSlot.Mainhand;
    private _inventory: Container | undefined;

    /**
     * The currently selected hotbar slot index for the player.
     *
     * @returns {number}
     */
    public get selected(): number {
        return this._player.selectedSlotIndex;
    }

    /**
     * Create an InventoryHandler for the given player.
     *
     * @param player - The Player whose inventory will be wrapped.
     * @param slot - A default equipment slot reference (unused by most methods).
     */
    constructor(player: Player, slot: EquipmentSlot = EquipmentSlot.Mainhand) {
        this._player = player;
        this.slot = slot;

        this._load();
    }

    /**
     * Load the player's inventory container component into the handler.
     */
    private _load() {
        this._inventory = this._player.getComponent(EntityComponentTypes.Inventory)?.container;
    }

    /**
     * Refresh the cached inventory reference.
     */
    public refresh() {
        this._load();
    }

    /**
     * Get a container slot by index.
     *
     * @param idx - Slot index to retrieve.
     * @returns The ContainerSlot or undefined when unavailable.
     */
    public getSlot(idx: number): ContainerSlot | undefined {
        return this._inventory?.getSlot(idx);
    }

    /**
     * Swap items between two slots within the player's container.
     *
     * @param slot - First slot index.
     * @param otherSlot - Second slot index.
     */
    public swapItems(slot: number, otherSlot: number) {
        this._inventory?.swapItems(slot, otherSlot, this._inventory);
    }

    /**
     * Add an item to the player's inventory.
     *
     * @param itemType - Item type identifier or ItemType instance.
     * @param amount - Number of items to add (default 1).
     */
    public addItem(itemType: string | ItemType | ItemStack, amount: number = 1) {
        if (itemType instanceof ItemStack) {
            this._inventory?.addItem(itemType);

            return;
        }

        this._inventory?.addItem(new ItemStack(itemType, amount));
    }

    /**
     * Remove a specified amount of an item from the player's inventory.
     *
     * @param itemType - Item type identifier or ItemType instance.
     * @param amount - Number of items to remove (default 1).
     * @param onlyInHotbar - Whether to only remove the item from the hotbar.
     * @returns True if the item was successfully removed, false otherwise.
     */
    public removeItem(itemType: string | ItemType, amount: number = 1, onlyInHotbar: boolean = false): boolean {
        const slot = this._inventory?.find(new ItemStack(itemType, amount));
        if (!slot) return false;

        if (onlyInHotbar && (slot < 0 || slot > 8)) {
            return false;
        } else {
            let stack = this._inventory?.getItem(slot);
            if (!stack) return false;
            if (stack.amount < amount) return false;

            if (stack.amount <= amount) {
                stack = undefined;
            } else {
                stack.amount -= amount;
            }

            this._inventory?.setItem(slot, stack);

            return true;
        }
    }

    public findItem(itemType: string | ItemType, onlyInHotbar: boolean = false, excludeSlots: number[] = []): number {
        for (let idx = 0; idx < (this._inventory?.size || 36); idx++) {
            if (excludeSlots.includes(idx)) continue;
            if (onlyInHotbar && (idx < 0 || idx > 8)) continue;

            const slot = this._inventory?.getSlot(idx);
            const stack = slot?.getItem();
            if (!stack || stack.type.id !== (itemType instanceof ItemType ? itemType.id : itemType)) continue;

            return idx;
        }

        return -1;
    }

    public setItem(slotIdx: number, itemStack?: ItemStack) {
        this._inventory?.setItem(slotIdx, itemStack);
    }
}
