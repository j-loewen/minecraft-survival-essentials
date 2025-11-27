import { BlockPermutation, BlockVolume, system, Vector3 } from "@minecraft/server";
import { Vector3Utils } from "@minecraft/math";
import { ToolTier, ToolType } from "./toolHandler.js";
import { MinecraftBlockTypes } from "@minecraft/vanilla-data";
import { PlayerHandler } from "./playerHandler.js";
import { Helper } from "./helper.js";
import { BlockHandler } from "./blockHandler.js";

/**
 * Structure - describes a searchable structure type (ore veins, trees, etc.)
 * used by StructureHandler to identify blocks of interest.
 */
export type Structure = {
    readonly name: string;
    readonly tags: string[];
    readonly toolType: ToolType;
    readonly toolTier: ToolTier;
    readonly items: string[];
    readonly limit: number;
    readonly breakingSound: string;
    readonly [key: string]: any;
};

// export class Structure {
//     public readonly name: string;
//     public readonly tags: string[];
//     public readonly toolType: ToolType;
//     public readonly toolTier: ToolTier;
//     public readonly items: string[];
//     public readonly limit: number;
//     public readonly breakingSound: string;

//     constructor(name: string, tags: string[], toolType: ToolType, toolTier: ToolTier, items: string[], limit: number, breakingSound: string) {
//         this.name = name;
//         this.tags = tags;
//         this.toolType = toolType;
//         this.toolTier = toolTier;
//         this.items = items;
//         this.limit = limit;
//         this.breakingSound = breakingSound;
//     }
// }

export enum BreakingDirection {
    NearestToFarthest,
    TopToBottom
}

const Structures: Structure[] = [
    {
        name: "Coal Ore - Vein",
        tags: ["overworld", "ore", "vein", "coal"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.CoalOre, MinecraftBlockTypes.DeepslateCoalOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Copper Ore - Vein",
        tags: ["overworld", "ore", "vein", "copper"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Stone,
        items: [MinecraftBlockTypes.CopperOre, MinecraftBlockTypes.DeepslateCopperOre, MinecraftBlockTypes.RawCopperBlock],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Diamond Ore - Vein",
        tags: ["overworld", "ore", "vein", "diamond"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Iron,
        items: [MinecraftBlockTypes.DiamondOre, MinecraftBlockTypes.DeepslateDiamondOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Emerald Ore - Vein",
        tags: ["overworld", "ore", "vein", "emerald"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Iron,
        items: [MinecraftBlockTypes.EmeraldOre, MinecraftBlockTypes.DeepslateEmeraldOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Iron Ore - Vein",
        tags: ["overworld", "ore", "vein", "iron"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Stone,
        items: [MinecraftBlockTypes.IronOre, MinecraftBlockTypes.DeepslateIronOre, MinecraftBlockTypes.RawIronBlock],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Gold Ore - Vein",
        tags: ["overworld", "ore", "vein", "gold"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Iron,
        items: [MinecraftBlockTypes.GoldOre, MinecraftBlockTypes.DeepslateGoldOre, MinecraftBlockTypes.RawGoldBlock],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Lapis Ore - Vein",
        tags: ["overworld", "ore", "vein", "lapis"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Stone,
        items: [MinecraftBlockTypes.LapisOre, MinecraftBlockTypes.DeepslateLapisOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Quartz Ore - Vein",
        tags: ["nether", "ore", "vein", "quartz"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.QuartzOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Redstone Ore - Vein",
        tags: ["overworld", "ore", "vein", "redstone"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Iron,
        items: [MinecraftBlockTypes.RedstoneOre, MinecraftBlockTypes.DeepslateRedstoneOre, MinecraftBlockTypes.LitRedstoneOre, MinecraftBlockTypes.LitDeepslateRedstoneOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Nether Gold Ore - Vein",
        tags: ["nether", "ore", "vein", "gold"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.NetherGoldOre],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Ancient Debris - Vein",
        tags: ["nether", "ore", "vein", "ancient-debris"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Diamond,
        items: [MinecraftBlockTypes.AncientDebris],
        limit: 32,
        breakingSound: "dig.stone"
    },
    {
        name: "Oak Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "oak"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.OakLog, MinecraftBlockTypes.StrippedOakLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.OakSapling
    },
    {
        name: "Spruce Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "spruce"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.SpruceLog, MinecraftBlockTypes.StrippedSpruceLog],
        limit: 160,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.SpruceSapling
    },
    {
        name: "Birch Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "birch"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.BirchLog, MinecraftBlockTypes.StrippedBirchLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.BirchSapling
    },
    {
        name: "Jungle Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "jungle"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.JungleLog, MinecraftBlockTypes.StrippedJungleLog],
        limit: 160,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.JungleSapling
    },
    {
        name: "Acacia Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "acacia"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.AcaciaLog, MinecraftBlockTypes.StrippedAcaciaLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.AcaciaSapling
    },
    {
        name: "Dark Oak Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "dark-oak"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.DarkOakLog, MinecraftBlockTypes.StrippedDarkOakLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.DarkOakSapling
    },
    {
        name: "Mangrove Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "mangrove"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.MangroveLog, MinecraftBlockTypes.StrippedMangroveLog, MinecraftBlockTypes.MangroveRoots],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.MangrovePropagule
    },
    {
        name: "Cherry Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "cherry"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.CherryLog, MinecraftBlockTypes.StrippedCherryLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.CherrySapling
    },
    {
        name: "Pale Oak Tree - Trunc",
        tags: ["overworld", "log", "tree", "trunk", "pale-oak"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.PaleOakLog, MinecraftBlockTypes.StrippedPaleOakLog],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.PaleOakSapling
    },
    {
        name: "Crimson Tree - Trunc",
        tags: ["nether", "log", "tree", "trunk", "crimson"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.CrimsonStem, MinecraftBlockTypes.StrippedCrimsonStem],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.CrimsonFungus
    },
    {
        name: "Warped Tree - Trunc",
        tags: ["nether", "log", "tree", "trunk", "warped"],
        toolType: ToolType.Axe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.WarpedStem, MinecraftBlockTypes.StrippedWarpedStem],
        limit: 64,
        breakingSound: "dig.wood",
        sapling: MinecraftBlockTypes.WarpedFungus
    },
    {
        name: "Oak Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "oak"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.OakLeaves],
        limit: 64,
        breakingSound: "dig.stone"
    },
    {
        name: "Spruce Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "spruce"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.SpruceLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Birch Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "birch"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.BirchLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Jungle Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "jungle"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.JungleLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Acacia Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "acacia"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.AcaciaLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Dark Oak Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "dark-oak"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.DarkOakLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Mangrove Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "mangrove"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.MangroveLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Cherry Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "cherry"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.CherryLeaves],
        limit: 64,
        breakingSound: "break.cherry_leaves"
    },
    {
        name: "Pale Oak Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "pale-oak"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.PaleOakLeaves],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Crimson Tree - Canopy",
        tags: ["nether", "leaves", "tree", "canopy", "crimson"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.NetherWartBlock, MinecraftBlockTypes.Shroomlight],
        limit: 64,
        breakingSound: "dig.grass"
    },
    {
        name: "Warped Tree - Canopy",
        tags: ["nether", "leaves", "tree", "canopy", "warped"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.WarpedWartBlock, MinecraftBlockTypes.Shroomlight],
        limit: 64,
        breakingSound: "dig.nether_wart"
    },
    {
        name: "Azalea Tree - Canopy",
        tags: ["overworld", "leaves", "tree", "canopy", "azalea"],
        toolType: ToolType.Hoe,
        toolTier: ToolTier.Wood,
        items: [MinecraftBlockTypes.AzaleaLeaves, MinecraftBlockTypes.AzaleaLeavesFlowered],
        limit: 64,
        breakingSound: "dig.azalea_leaves"
    },
    {
        name: "Tunnel",
        tags: ["overworld", "nether", "stone", "netherrack", "excavator"],
        toolType: ToolType.Pickaxe,
        toolTier: ToolTier.Wood,
        items: [
            MinecraftBlockTypes.Stone,
            MinecraftBlockTypes.Diorite,
            MinecraftBlockTypes.Cobblestone,
            MinecraftBlockTypes.Andesite,
            MinecraftBlockTypes.Granite,
            MinecraftBlockTypes.Deepslate,
            MinecraftBlockTypes.Tuff,
            MinecraftBlockTypes.CobbledDeepslate,
            MinecraftBlockTypes.Basalt,
            MinecraftBlockTypes.Blackstone,
            MinecraftBlockTypes.EndStone,
            MinecraftBlockTypes.Sandstone,
            MinecraftBlockTypes.RedSandstone,
            MinecraftBlockTypes.Netherrack
        ],
        limit: 8,
        breakingSound: "dig.stone"
    },
    {
        name: "Sand Tunnel",
        tags: ["overworld", "dirt", "sand", "gravel", "excavator"],
        toolType: ToolType.Shovel,
        toolTier: ToolTier.Wood,
        items: [
            MinecraftBlockTypes.Gravel,
            MinecraftBlockTypes.Dirt,
            MinecraftBlockTypes.CoarseDirt,
            MinecraftBlockTypes.DirtWithRoots,
            MinecraftBlockTypes.GrassBlock,
            MinecraftBlockTypes.Podzol,
            MinecraftBlockTypes.Mycelium,
            MinecraftBlockTypes.Sand,
            MinecraftBlockTypes.RedSand,
            MinecraftBlockTypes.SoulSand,
            MinecraftBlockTypes.SoulSoil,
            MinecraftBlockTypes.Clay,
            MinecraftBlockTypes.Snow
        ],
        limit: 8,
        breakingSound: "dig.sand"
    }
];

/**
 * Handles the detection and location of structures within a Minecraft world.
 *
 * This class searches for blocks matching specific structure patterns within a defined
 * volume around an origin point. It can identify structures based on block types and
 * tags, optionally performing recursive searches to find connected blocks that form
 * larger structures.
 *
 * @example
 * ```typescript
 * const handler = new StructureHandler(
 *   player,
 *   { x: 100, y: 64, z: 200 },
 *   blockPermutation,
 *   ["mining", "ore"],
 *   { from: { x: -5, y: -5, z: -5 }, to: { x: 5, y: 5, z: 5 } },
 *   true
 * );
 * console.log(handler.locations); // Array of detected structure locations
 * ```
 */
export class StructureHandler {
    private _player: PlayerHandler;
    private _location: Vector3;
    private _permutation: BlockPermutation;
    private _type?: Structure;
    private _offset: { from: Vector3; to: Vector3 };
    private _recursive: boolean;
    private _tags: string[] = [];
    private _limit: number = 0;
    public locations: Vector3[] = [];

    /**
     * The detected Structure type for the current search. When no structure
     * matches the tags/permutation, an "Unknown" placeholder is returned.
     *
     * @returns {Structure}
     */
    public get type() {
        return this._type ?? { name: "Unknown", tags: [], toolType: ToolType.None, toolTier: ToolTier.None, items: [], limit: 0, breakingSound: "" };
    }

    /**
     * Create a StructureHandler which will locate instances of a Structure
     * near the provided location matching the provided tags and permutation.
     *
     * @param player - PlayerHandler owning the operation
     * @param location - Origin location to begin searching from
     * @param permutation - BlockPermutation that matched the potential structure
     * @param tags - Tags that describe the structure (used to filter Structure entries)
     * @param offset - Search volume offset from the origin (from/to)
     * @param recursive - Whether to recursively expand the search to connected locations
     * @param limit - Maximum number of locations to find
     */
    constructor(
        player: PlayerHandler,
        location: Vector3,
        permutation: BlockPermutation,
        tags: string[],
        offset: { from: Vector3; to: Vector3 },
        recursive: boolean = true,
        limit: number = 0
    ) {
        this._player = player;
        this._location = location;
        this._permutation = permutation;
        this._offset = offset;
        this._recursive = recursive;
        this._tags = tags;
        this._limit = limit;
        this._load();
    }

    /**
     * Internal loader that detects the Structure type and searches for matching
     * blocks within the defined area.
     */
    private _load() {
        this._type = Structures.find((x) => this._tags.every((tag) => x.tags.includes(tag)) && x.items.includes(this._permutation.type.id));
        if (!this._type) return;

        this.locations = this._searchInArea(this._location) ?? [];
    }

    /**
     * Search for blocks matching the Structure's item types within the defined
     * volume around the origin. This method will optionally recurse to find
     * connected blocks when `this._recursive` is true.
     *
     * @param origin - Origin location to search from.
     * @param _exclude - Array of locations to exclude (used during recursion).
     * @returns An array of Vector3 locations matching the structure or undefined.
     */
    private _searchInArea(origin: Vector3, _exclude: Vector3[] = []): Vector3[] | undefined {
        if (!this._type) return;

        const volume = new BlockVolume(Vector3Utils.add(origin, this._offset.from), Vector3Utils.add(origin, this._offset.to));
        const blocks = this._player.dimension.getBlocks(volume, { includeTypes: this._type.items }, false);

        const res: Vector3[] = [];
        for (const block of blocks.getBlockLocationIterator()) {
            if (!block) continue;
            if (_exclude.some((loc) => loc.x === block.x && loc.y === block.y && loc.z === block.z)) continue;

            res.push(block);
        }

        if (this._recursive && res.length + _exclude.length < (this._limit > 0 ? this._limit : this._type.limit)) {
            let blocksToCheck = [...res];

            const filteredBlocks = blocksToCheck.reduce(
                (acc, block) => {
                    const key_bottom = `${block.x},bottom,${block.z}`;
                    if (!acc[key_bottom] || block.y < acc[key_bottom].y) {
                        acc[key_bottom] = block;
                    }

                    const key_top = `${block.x},top,${block.z}`;
                    if (!acc[key_top] || block.y > acc[key_top].y) {
                        acc[key_top] = block;
                    }
                    return acc;
                },
                {} as Record<string, Vector3>
            );

            blocksToCheck = Object.values(filteredBlocks);

            for (const block of blocksToCheck) {
                res.push(...(this._searchInArea(block, [...res, ..._exclude]) ?? []));
            }
        }

        return res; //.slice(0, searchOptions.limit);
    }

    /**
     * Sort an array of locations by increasing distance from the origin.
     *
     * @param origin - Reference point to measure distance from.
     * @param locations - Array of Vector3 locations to sort.
     * @returns The sorted array.
     */
    private _sortByDistance(origin: Vector3, locations: Vector3[]): Vector3[] {
        return locations.sort((a, b) => {
            return Vector3Utils.distance(origin, a) - Vector3Utils.distance(origin, b);
        });
    }

    /**
     * Sort an array of locations from top to bottom based on Y coordinate.
     *
     * @param origin - Reference point to measure distance from.
     * @param locations - Array of Vector3 locations to sort.
     * @returns The sorted array.
     */
    private _sortFromTopToBottom(locations: Vector3[]): Vector3[] {
        return locations.sort((a, b) => {
            return a.y - b.y;
        });
    }

    /**
     * Breaks the located structure blocks using the player's tool, if valid.
     * @param breakingDirection - The direction in which to break the blocks.
     * @returns {Promise<boolean>} A promise that resolves to true if the breaking was successful, false otherwise.
     */
    public async break(breakingDirection: BreakingDirection = BreakingDirection.NearestToFarthest): Promise<boolean> {
        if (!this._type) return false;
        if (this.locations.length === 0) return true;
        if (this._player.tool.type !== this._type.toolType) return false;
        if (this._player.tool.tier < this._type.toolTier) return false;

        if (this._player.tool.durability <= 2) return false;

        if (breakingDirection === BreakingDirection.TopToBottom) {
            this.locations = this._sortByDistance(this._location, this.locations).slice(0, this._limit > 0 ? this._limit : this._type.limit);
            this.locations = this._sortFromTopToBottom(this.locations);
        } else {
            this.locations = this._sortByDistance(this._location, this.locations).slice(0, this._limit > 0 ? this._limit : this._type.limit);
        }

        for (const location of this.locations) {
            if (this._player.tool.type !== this._type.toolType) return false;
            if (this._player.tool.tier < this._type.toolTier) return false;

            if (this._player.tool.durability <= 2) {
                return false;
            }

            const block = new BlockHandler(this._player, location);
            block.break(this._player.tool, this._type.breakingSound);

            this._player.tool.damage();

            let timeout = 0;
            if (this.locations.length < 10) {
                timeout = Helper.getRandomInt(1, 3) !== 2 ? 1 : 0;
            } else {
                timeout = Helper.getRandomInt(1, Math.ceil(this.locations.length / 10)) === 2 ? 1 : 0;
            }
            await new Promise<void>((resolve) => system.runTimeout(() => resolve(), timeout));
        }

        return true;
    }
}
