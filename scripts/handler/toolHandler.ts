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

export enum ToolType {
    None = "",
    FlintAndSteel = "FlintAndSteel",
    Axe = "Axe",
    Pickaxe = "Pickaxe",
    Shovel = "Shovel",
    Hoe = "Hoe",
    Shears = "Shears",
    FishingRod = "FishingRod",
    CarrotOnAStick = "CarrotOnAStick",
    WarpedFungusOnAStick = "WarpedFungusOnAStick",
    Brush = "Brush"
}

const ToolTypes: { type: ToolType; items: string[] }[] = [
    {
        type: ToolType.Axe,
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
        type: ToolType.Hoe,
        items: [
            MinecraftItemTypes.WoodenHoe,
            MinecraftItemTypes.StoneHoe,
            MinecraftItemTypes.IronHoe,
            MinecraftItemTypes.GoldenHoe,
            MinecraftItemTypes.DiamondHoe,
            MinecraftItemTypes.NetheriteHoe,
            MinecraftItemTypes.CopperHoe
        ]
    },
    {
        type: ToolType.Pickaxe,
        items: [
            MinecraftItemTypes.WoodenPickaxe,
            MinecraftItemTypes.StonePickaxe,
            MinecraftItemTypes.IronPickaxe,
            MinecraftItemTypes.GoldenPickaxe,
            MinecraftItemTypes.DiamondPickaxe,
            MinecraftItemTypes.NetheritePickaxe,
            MinecraftItemTypes.CopperPickaxe
        ]
    },
    {
        type: ToolType.Shovel,
        items: [
            MinecraftItemTypes.WoodenShovel,
            MinecraftItemTypes.StoneShovel,
            MinecraftItemTypes.IronShovel,
            MinecraftItemTypes.GoldenShovel,
            MinecraftItemTypes.DiamondShovel,
            MinecraftItemTypes.NetheriteShovel,
            MinecraftItemTypes.CopperShovel
        ]
    },
    {
        type: ToolType.Shears,
        items: [MinecraftItemTypes.Shears]
    },
    {
        type: ToolType.FlintAndSteel,
        items: [MinecraftItemTypes.FlintAndSteel]
    },
    {
        type: ToolType.FishingRod,
        items: [MinecraftItemTypes.FishingRod]
    },
    {
        type: ToolType.CarrotOnAStick,
        items: [MinecraftItemTypes.CarrotOnAStick]
    },
    {
        type: ToolType.WarpedFungusOnAStick,
        items: [MinecraftItemTypes.WarpedFungusOnAStick]
    },
    {
        type: ToolType.Brush,
        items: [MinecraftItemTypes.Brush]
    }
];

export enum ToolTier {
    None = -1,
    Wood = 0,
    Gold = 0,
    Stone = 1,
    Copper = 1,
    Iron = 2,
    Diamond = 3,
    Netherite = 4
}

const ToolTiers: { tier: ToolTier; items: string[] }[] = [
    {
        tier: ToolTier.Wood,
        items: [MinecraftItemTypes.WoodenAxe, MinecraftItemTypes.WoodenPickaxe, MinecraftItemTypes.WoodenShovel, MinecraftItemTypes.WoodenHoe]
    },
    {
        tier: ToolTier.Gold,
        items: [MinecraftItemTypes.GoldenAxe, MinecraftItemTypes.GoldenPickaxe, MinecraftItemTypes.GoldenShovel, MinecraftItemTypes.GoldenHoe]
    },
    {
        tier: ToolTier.Stone,
        items: [MinecraftItemTypes.StoneAxe, MinecraftItemTypes.StonePickaxe, MinecraftItemTypes.StoneShovel, MinecraftItemTypes.StoneHoe]
    },
    {
        tier: ToolTier.Copper,
        items: [MinecraftItemTypes.CopperAxe, MinecraftItemTypes.CopperPickaxe, MinecraftItemTypes.CopperShovel, MinecraftItemTypes.CopperHoe]
    },
    {
        tier: ToolTier.Iron,
        items: [MinecraftItemTypes.IronAxe, MinecraftItemTypes.IronPickaxe, MinecraftItemTypes.IronShovel, MinecraftItemTypes.IronHoe]
    },
    {
        tier: ToolTier.Diamond,
        items: [MinecraftItemTypes.DiamondAxe, MinecraftItemTypes.DiamondPickaxe, MinecraftItemTypes.DiamondShovel, MinecraftItemTypes.DiamondHoe]
    },
    {
        tier: ToolTier.Netherite,
        items: [MinecraftItemTypes.NetheriteAxe, MinecraftItemTypes.NetheritePickaxe, MinecraftItemTypes.NetheriteShovel, MinecraftItemTypes.NetheriteHoe]
    }
];

/**
 * ToolHandler - encapsulates logic for a player's held tool. Provides
 * information about tool type, tier, durability and enchantments, and
 * methods to damage or destroy the tool.
 */
export class ToolHandler {
    private _player: Player;
    public readonly slot: EquipmentSlot = EquipmentSlot.Mainhand;
    private _type: ToolType = ToolType.None;
    private _tier: ToolTier = ToolTier.None;
    private _equippable: EntityEquippableComponent | undefined = undefined;
    private _stack: ItemStack | undefined = undefined;
    private _durability: ItemDurabilityComponent | undefined = undefined;
    private _enchantments: ItemEnchantableComponent | undefined = undefined;
    private _isCreativeMode: boolean = false;

    /**
     * The resolved tool type for the currently equipped item.
     *
     * @returns {ToolType}
     */
    public get type(): ToolType {
        return this._type;
    }

    /**
     * The resolved tool tier (material) for the currently equipped item.
     *
     * @returns {ToolTier}
     */
    public get tier(): ToolTier {
        return this._tier;
    }

    /**
     * Remaining durability of the currently equipped tool.
     *
     * @returns {number} Remaining durability (maxDurability - damage). Returns 0
     * if durability data is unavailable.
     */
    public get durability(): number {
        if (!this._durability) return 0;

        return this._durability.maxDurability - this._durability.damage;
    }

    /**
     * Maximum durability of the currently equipped tool.
     *
     * @returns {number} Maximum durability. Returns 0 if durability data is unavailable.
     */
    public get maxDurability(): number {
        return this._durability?.maxDurability ?? 0;
    }

    /**
     * Level of the Unbreaking enchantment on the equipped tool.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get unbreaking(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.Unbreaking)?.level ?? 0;
    }

    /**
     * Level of the Fortune enchantment on the equipped tool.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get fortune(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.Fortune)?.level ?? 0;
    }

    /**
     * Level of the Silk Touch enchantment on the equipped tool.
     *
     * @returns {number} Enchantment level (0 when not present).
     */
    public get silktouch(): number {
        return this._enchantments?.getEnchantment(MinecraftEnchantmentTypes.SilkTouch)?.level ?? 0;
    }

    /**
     * Create a ToolHandler for a player and equipment slot.
     *
     * @param player - The Player instance to inspect.
     * @param slot - The equipment slot to read the tool from (default: Mainhand).
     */
    constructor(player: Player, slot: EquipmentSlot = EquipmentSlot.Mainhand) {
        this._player = player;
        this.slot = slot;

        this._load();
    }

    /**
     * Internal loader that resolves the currently equipped ItemStack,
     * its durability component, enchantments, and determines the ToolType.
     *
     * This method reads the player's Equippable component and populates the
     * internal cached fields. It is safe to call multiple times to refresh
     * the handler's state.
     */
    private _load() {
        this._type = ToolType.None;
        this._tier = ToolTier.None;
        this._equippable = undefined;
        this._stack = undefined;
        this._durability = undefined;
        this._enchantments = undefined;

        this._isCreativeMode = this._player.getGameMode() === GameMode.Creative;

        this._equippable = this._player.getComponent(EntityComponentTypes.Equippable);
        if (!this._equippable) return;

        this._stack = this._equippable.getEquipment(this.slot);
        if (!this._stack) return;

        this._type = ToolTypes.find((x) => x.items.includes(this._stack?.type.id ?? ""))?.type ?? ToolType.None;
        this._tier = ToolTiers.find((x) => x.items.includes(this._stack?.type.id ?? ""))?.tier ?? ToolTier.None;
        this._durability = this._stack.getComponent(ItemComponentTypes.Durability);
        this._enchantments = this._stack.getComponent(ItemComponentTypes.Enchantable);
    }

    /**
     * Refresh the handler's cached state by re-reading the player's equippable
     * component and the current ItemStack.
     */
    public refresh() {
        this._load();
    }

    /**
     * Attempt to damage the currently equipped tool by a specified amount.
     * The method respects creative mode and the Unbreaking enchantment via
     * the item's getDamageChance. If the damage reduces the remaining
     * durability to 0 or less the tool is destroyed.
     *
     * @param amount - The amount of damage to apply (default: 1).
     */
    public damage(amount: number = 1) {
        if (this._isCreativeMode || !this._durability) return;

        const damage = Math.round(Math.random() * 100) <= this._durability.getDamageChance(this.unbreaking) ? amount : 0;
        if (damage <= 0) return;

        if (this.durability - damage <= 0) {
            this.destroy();

            return;
        }

        this._durability.damage += damage;

        if (this._stack?.type.id === this._equippable?.getEquipment(this.slot)?.type.id) {
            this._equippable?.setEquipment(this.slot, this._stack);
        }
    }

    /**
     * Destroy (unequip) the currently equipped tool and play the break sound.
     */
    public destroy() {
        if (this._isCreativeMode || !this._equippable) return;

        this._equippable.setEquipment(this.slot, undefined);
        this._player.playSound("random.break");
    }
}
