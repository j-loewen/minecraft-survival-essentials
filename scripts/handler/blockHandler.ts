import { Block, BlockPermutation, BlockType, GameMode, ItemStack, Vector3, world } from "@minecraft/server";
import { MinecraftBlockTypes, MinecraftEntityTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";
import { ToolHandler } from "./toolHandler.js";
import { PlayerHandler } from "./playerHandler.js";
import { DropsHandler } from "./dropsHandler.js";

export enum BlockSide {
    Bottom,
    Top,
    North,
    South,
    West,
    East
}

/**
 * BlockHandler - helper for interacting with a single block at a location.
 *
 * Provides logic for breaking blocks, calculating drops (respecting
 * Fortune/Silk Touch), and spawning resulting items/particles/sounds.
 */
export class BlockHandler {
    private _player: PlayerHandler;
    private _location: Vector3;
    private _block?: Block;
    private _permutation?: BlockPermutation;
    private _isCreativeMode: boolean = false;

    /**
     * The resolved tool type for the currently equipped item.
     *
     * @returns {MinecraftBlockTypes}
     */
    public get type(): MinecraftBlockTypes {
        return this._permutation ? (this._permutation.type.id as MinecraftBlockTypes) : MinecraftBlockTypes.Air;
    }

    /**
     * Create a BlockHandler for a player at a specific location.
     *
     * @param player - The PlayerHandler owning this operation.
     * @param location - Block location Vector3.
     * @param permutation - Optional block permutation to use instead of the
     * block's current permutation.
     */
    constructor(player: PlayerHandler, location: Vector3, permutation?: BlockPermutation) {
        this._player = player;
        this._location = location;
        this._block = player.dimension.getBlock(this._location);
        this._permutation = !permutation ? this._block?.permutation : permutation;

        this._load();
    }

    /**
     * Internal load to determine if the player is in creative mode. This
     * information is used to skip destruction/drops when appropriate.
     */
    private _load() {
        this._isCreativeMode = this._player.getGameMode() === GameMode.Creative;
    }

    /**
     * Break the targeted block, honoring silk touch, fortune and creative
     * mode. This method will set the block to air, spawn particles/sounds
     * and spawn dropped items and XP orbs as appropriate.
     *
     * @param tool - Optional ToolHandler for the tool used to break the block
     * (used for fortune/silk touch checks).
     * @param sound - Sound to play when breaking (default: "dig.wood").
     */
    public break(tool: ToolHandler | undefined, sound: string = "dig.wood"): void {
        if (!this._permutation || !this._block) return;
        if (this._block.isAir) return;
        if (this._isCreativeMode) return this._block.setType(MinecraftBlockTypes.Air);

        //TODO: LootManager
        //https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.LootTableManager.html
        const drops = DropsHandler.getForBlock(this._permutation.type.id, tool?.silktouch ?? 0, tool?.fortune ?? 0);
        //const drops = world.getLootTableManager().generateLootFromBlockPermutation(this._permutation, this._player.mainhand) || [];

        this._block.setType(MinecraftBlockTypes.Air);

        try {
            if (Math.round(Math.random()) === 1) {
                this._player.dimension.spawnParticle("minecraft:falling_dust_gravel_particle", this._location);
            }
        } catch {}

        this._player.dimension.playSound(sound, this._location);

        if (drops.length > 0) {
            for (const drop of drops) {
                this._block.dimension.spawnItem(new ItemStack(drop.item, drop.amount), this._location);
                if (drop.xp >= 1) {
                    for (let i = 0; i < drop.xp; i++) {
                        this._player.dimension.spawnEntity(MinecraftEntityTypes.XpOrb, this._location);
                    }
                }
            }
        }
    }

    /**
     * Place an item on a specific side of the block.
     *
     * @param item - The item type to place.
     * @param side - The side of the block to place the item on.
     * @param override - Whether to override the block if it's not air.
     */
    public placeOn(item: MinecraftBlockTypes, side: BlockSide, override: boolean = false): void {
        if (!this._block) return;

        let _block: Block | undefined;

        if (side === BlockSide.Top) {
            _block = this._block.above();
        } else if (side === BlockSide.Bottom) {
            _block = this._block.below();
        } else if (side === BlockSide.North) {
            _block = this._block.north();
        } else if (side === BlockSide.South) {
            _block = this._block.south();
        } else if (side === BlockSide.West) {
            _block = this._block.west();
        } else if (side === BlockSide.East) {
            _block = this._block.east();
        }

        if (!_block) return;
        if (!_block.isAir && !override) return;

        _block.setType(item);
    }
}
