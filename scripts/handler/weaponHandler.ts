import {
    EntityComponentTypes,
    EntityEquippableComponent,
    EquipmentSlot,
    GameMode,
    ItemComponentTypes,
    ItemDurabilityComponent,
    ItemEnchantableComponent,
    ItemStack,
    Player
} from "@minecraft/server";
import { MinecraftEnchantmentTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";

export enum WeaponType {
    None = "",
    Axe = "Axe",
    Sword = "Sword",
    Bow = "Bow",
    Trident = "Trident"
}

const WeaponTypes: { type: WeaponType; items: string[] }[] = [
    {
        type: WeaponType.Axe,
        items: [
            MinecraftItemTypes.WoodenAxe,
            MinecraftItemTypes.StoneAxe,
            MinecraftItemTypes.IronAxe,
            MinecraftItemTypes.GoldenAxe,
            MinecraftItemTypes.DiamondAxe,
            MinecraftItemTypes.NetheriteAxe,
            MinecraftItemTypes.CopperAxe
        ]
    },
    {
        type: WeaponType.Sword,
        items: [
            MinecraftItemTypes.WoodenSword,
            MinecraftItemTypes.StoneSword,
            MinecraftItemTypes.IronSword,
            MinecraftItemTypes.GoldenSword,
            MinecraftItemTypes.DiamondSword,
            MinecraftItemTypes.NetheriteSword,
            MinecraftItemTypes.CopperSword
        ]
    },
    {
        type: WeaponType.Bow,
        items: [MinecraftItemTypes.Bow]
    },
    {
        type: WeaponType.Trident,
        items: [MinecraftItemTypes.Trident]
    }
];

/**
 * WeaponHandler - encapsulates logic for reading and manipulating a player's
 * equipped weapon (or tool) in a specific equipment slot.
 *
 * It resolves the weapon type, durability, and enchantments and provides
 * convenience methods to damage or destroy the equipped item.
 */
export class WeaponHandler {
    private _player: Player;
    public readonly slot: EquipmentSlot = EquipmentSlot.Mainhand;
    private _type: WeaponType = WeaponType.None;
    private _equippable: EntityEquippableComponent | undefined = undefined;
    private _stack: ItemStack | undefined = undefined;
    private _durability: ItemDurabilityComponent | undefined = undefined;
    private _enchantments: ItemEnchantableComponent | undefined = undefined;
    private _isCreativeMode: boolean = false;

    /**
     * The resolved weapon type for the currently equipped item.
     *
     * @returns {WeaponType} One of the WeaponType enum values, or WeaponType.None
     * if no recognized weapon is equipped.
     */
    public get type(): WeaponType {
        return this._type;
    }

    /**
     * Remaining durability of the currently equipped item.
     *
     * @returns {number} Remaining durability (maxDurability - damage). Returns 0
     * if durability data is unavailable.
     */
    public get durability(): number {
        if (!this._durability) return 0;

        return this._durability.maxDurability - this._durability.damage;
    }

    /**
     * Maximum durability of the currently equipped item.
     *
     * @returns {number} Maximum durability. Returns 0 if durability data is unavailable.
     */
    public get maxDurability(): number {
        return this._durability?.maxDurability ?? 0;
    }

    /**
     * Level of the Unbreaking enchantment on the equipped item.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get unbreaking(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.Unbreaking)?.level ?? 0;
    }

    /**
     * Level of the Looting enchantment on the equipped item.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get looting(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.Looting)?.level ?? 0;
    }

    /**
     * Level of the Channeling enchantment on the equipped item.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get channeling(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.Channeling)?.level ?? 0;
    }

    /**
     * Create a new WeaponHandler for a given player and equipment slot.
     *
     * @param player - The Player instance whose equipment will be inspected.
     * @param slot - The equipment slot to read from (default: Mainhand).
     */
    constructor(player: Player, slot: EquipmentSlot = EquipmentSlot.Mainhand) {
        this._player = player;
        this.slot = slot;

        this._load();
    }

    /**
     * Internal loader that resolves the currently equipped ItemStack,
     * its durability component, enchantments, and determines the WeaponType.
     *
     * This method reads the player's Equippable component and populates the
     * internal cached fields. It is safe to call multiple times to refresh
     * the handler's state.
     */
    private _load() {
        this._type = WeaponType.None;
        this._equippable = undefined;
        this._stack = undefined;
        this._durability = undefined;
        this._enchantments = undefined;

        this._isCreativeMode = this._player.getGameMode() === GameMode.Creative;

        this._equippable = this._player.getComponent(EntityComponentTypes.Equippable);
        if (!this._equippable) return;

        this._stack = this._equippable.getEquipment(this.slot);
        if (!this._stack) return;

        this._type = WeaponTypes.find((x) => x.items.includes(this._stack?.type.id ?? ""))?.type ?? WeaponType.None;
        this._durability = this._stack.getComponent(ItemComponentTypes.Durability);
        this._enchantments = this._stack.getComponent(ItemComponentTypes.Enchantable);
    }

    /**
     * Refresh cached information about the equipped item.
     */
    public refresh() {
        this._load();
    }

    /**
     * Attempt to damage the currently equipped item by a specified amount.
     *
     * The method respects creative mode and the Unbreaking enchantment by
     * using the item's `getDamageChance` to determine whether damage occurs.
     * If the damage results in zero or less remaining durability the item is
     * destroyed via `destroy()`.
     *
     * @param amount - The amount of damage to apply (default: 1). Must be a
     * positive integer.
     */
    public damage(amount: number = 1) {
        if (this._isCreativeMode || !this._durability) return;

        const damage = Math.round(Math.random() * 100) <= this._durability.getDamageChance(this.unbreaking) ? amount : 0;
        if (damage <= 0) return;

        if (this.durability + damage <= 0) {
            this.destroy();

            return;
        }

        this._durability.damage += damage;

        if (this._stack?.type.id === this._equippable?.getEquipment(this.slot)?.type.id) {
            this._equippable?.setEquipment(this.slot, this._stack);
        }
    }

    /**
     * Destroy (unequip) the currently equipped item and play the break sound.
     *
     * This operation does nothing in creative mode or if no equippable
     * component is present.
     */
    public destroy() {
        if (this._isCreativeMode || !this._equippable) return;

        this._equippable.setEquipment(this.slot, undefined);
        this._player.playSound("random.break");
    }
}
