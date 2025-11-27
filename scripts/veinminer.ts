import { BlockPermutation, Vector3 } from "@minecraft/server";
import { PlayerHandler } from "./handler/playerHandler.js";
import { StructureHandler } from "./handler/structureHandler.js";
import { ToolType } from "./handler/toolHandler.js";
import { iFeature } from "./ifeature.js";
import { Settings } from "./settings.js";

export class Veinminer implements iFeature {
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
        this._settings = new Settings("veinminer", player, []);
        this._player = player;
    }

    public async onPlayerBreakBlock(location: Vector3, permutation: BlockPermutation) {
        if (this._player.tool.type !== ToolType.Pickaxe) return;
        if (this._player.isSneaking) return;

        const structure = new StructureHandler(this._player, location, permutation, ["ore", "vein"], { from: { x: -1, y: -1, z: -1 }, to: { x: 1, y: 1, z: 1 } });
        const structureRemoved = await structure.break();
    }
}
