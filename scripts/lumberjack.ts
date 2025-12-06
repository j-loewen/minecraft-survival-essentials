import { BlockPermutation, system, Vector3 } from "@minecraft/server";
import { ToolType } from "./handler/toolHandler.js";
import { BlockHandler, BlockSide } from "./handler/blockHandler.js";
import { StructureHandler } from "./handler/structureHandler.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { MinecraftBlockTypes } from "@minecraft/vanilla-data";
import { iFeature } from "./ifeature.js";
import { FormControlType, Settings } from "./settings.js";
import { InventorySearchMode } from "./handler/inventoryHandler.js";

export class Lumberjack implements iFeature {
    private static VALID_OVERWORLD_GROWABLE_BLOCKS = [
        MinecraftBlockTypes.Dirt,
        MinecraftBlockTypes.GrassBlock,
        MinecraftBlockTypes.Podzol,
        MinecraftBlockTypes.Mycelium,
        MinecraftBlockTypes.DirtWithRoots,
        MinecraftBlockTypes.CoarseDirt,
        MinecraftBlockTypes.MossBlock,
        MinecraftBlockTypes.PaleMossBlock,
        MinecraftBlockTypes.Farmland,
        MinecraftBlockTypes.Mud
    ];

    private static VALID_NETHER_GROWABLE_BLOCKS = [MinecraftBlockTypes.CrimsonNylium, MinecraftBlockTypes.WarpedNylium];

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
        this._settings = new Settings("lumberjack", player, [
            {
                id: "place_sapling",
                type: FormControlType.Toggle,
                text: "",
                value: false
            }
        ]);
        this._player = player;
    }

    private isValidGrowableBlock(tree: StructureHandler, block: BlockHandler): boolean {
        if (!tree) return false;
        if (!block) return false;

        if (tree.type.tags.includes("overworld") && Lumberjack.VALID_OVERWORLD_GROWABLE_BLOCKS.includes(block.type)) {
            return true;
        } else if (tree.type.tags.includes("nether") && Lumberjack.VALID_NETHER_GROWABLE_BLOCKS.includes(block.type)) {
            return true;
        }

        return false;
    }

    public async onPlayerBreakBlock(location: Vector3, permutation: BlockPermutation) {
        if (this._player.tool.type !== ToolType.Axe && this._player.tool.type !== ToolType.Hoe) return;
        if (this._player.isSneaking) return;

        let offset = { from: { x: -1, y: -1, z: -1 }, to: { x: 1, y: 1, z: 1 } };
        const tags = ["tree"];
        if (this._player.tool.type === ToolType.Axe) {
            // cut trees only upwards
            offset = { from: { x: -1, y: 0, z: -1 }, to: { x: 1, y: 5, z: 1 } };
            tags.push("trunk");
        } else if (this._player.tool.type === ToolType.Hoe) {
            tags.push("canopy");
        }

        const structure = new StructureHandler(this._player, location, permutation, tags, offset);
        const structureRemoved = await structure.break();

        if (structureRemoved && structure.type.sapling && Boolean(this._settings.get("place_sapling", false))) {
            await new Promise<void>((resolve) => system.runTimeout(() => resolve(), 2));

            structure.locations.push(location);
            const lowestY = Math.min(...structure.locations.map((loc) => loc.y));

            for (const loc of structure.locations.filter((loc) => loc.y === lowestY)) {
                const b = new BlockHandler(this._player, { x: loc.x, y: loc.y - 1, z: loc.z });

                if (this.isValidGrowableBlock(structure, b)) {
                    if (this._player.inventory?.remove(structure.type.sapling, 1, [0, 1, 2, 3, 4, 5, 6, 7, 8], InventorySearchMode.Include)) {
                        b.placeOn(structure.type.sapling, BlockSide.Top);
                    }
                }
            }
        }
    }
}
