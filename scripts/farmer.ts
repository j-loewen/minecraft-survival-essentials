import { BlockPermutation, system, Vector3 } from "@minecraft/server";
import { ToolType } from "./handler/toolHandler.js";
import { BlockHandler, BlockSide } from "./handler/blockHandler.js";
import { StructureHandler } from "./handler/structureHandler.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { MinecraftBlockTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";
import { iFeature } from "./ifeature.js";
import { FormControlType, Settings } from "./settings.js";

export class Farmer implements iFeature {
    private static VALID_OVERWORLD_GROWABLE_BLOCKS = [MinecraftBlockTypes.Farmland];
    private static VALID_NETHER_GROWABLE_BLOCKS = [MinecraftBlockTypes.SoulSand];

    private _settings: Settings;
    private _player: PlayerHandler;

    public get settings(): Settings {
        return this._settings;
    }

    public get isEnabled(): boolean {
        return this._settings.isEnabled;
    }

    public get isAvailable(): boolean {
        return this._settings.isAvailable;
    }

    public constructor(player: PlayerHandler) {
        this._settings = new Settings("farmer", player, []);
        this._player = player;
    }

    private isValidGrowableBlock(item: MinecraftItemTypes, block: BlockHandler): boolean {
        if (!block) return false;

        if (item === MinecraftItemTypes.NetherWart && Farmer.VALID_NETHER_GROWABLE_BLOCKS.includes(block.type)) {
            return true;
        } else if (Farmer.VALID_OVERWORLD_GROWABLE_BLOCKS.includes(block.type)) {
            return true;
        }

        return false;
    }

    public async onPlayerBreakBlock(location: Vector3, permutation: BlockPermutation) {
        if (this._player.tool.type !== ToolType.Hoe) return;
        if (this._player.isSneaking) return;

        let seedItem: MinecraftItemTypes | null = null;
        let seedBlock: MinecraftBlockTypes | null = null;

        switch (permutation.type.id) {
            case MinecraftBlockTypes.Wheat:
                seedItem = MinecraftItemTypes.WheatSeeds;
                seedBlock = MinecraftBlockTypes.Wheat;

                break;
            case MinecraftBlockTypes.Carrots:
                seedItem = MinecraftItemTypes.Carrot;
                seedBlock = MinecraftBlockTypes.Carrots;

                break;
            case MinecraftBlockTypes.Potatoes:
                seedItem = MinecraftItemTypes.Potato;
                seedBlock = MinecraftBlockTypes.Potatoes;

                break;
            case MinecraftBlockTypes.Beetroot:
                seedItem = MinecraftItemTypes.BeetrootSeeds;
                seedBlock = MinecraftBlockTypes.Beetroot;

                break;
            case MinecraftBlockTypes.NetherWart:
                seedItem = MinecraftItemTypes.NetherWart;
                seedBlock = MinecraftBlockTypes.NetherWart;

                break;
            default:
                return;
        }

        const b = new BlockHandler(this._player, { x: location.x, y: location.y - 1, z: location.z });
        if (this.isValidGrowableBlock(seedItem, b)) {
            if (this._player.inventory?.remove(seedItem, 1, [0, 1, 2, 3, 4, 5, 6, 7, 8])) {
                b.placeOn(seedBlock, BlockSide.Top);
            }
        }
    }
}
