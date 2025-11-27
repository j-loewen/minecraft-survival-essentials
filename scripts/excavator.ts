import { BlockPermutation, system, Vector3 } from "@minecraft/server";
import { ToolType } from "./handler/toolHandler.js";
import { BreakingDirection, StructureHandler } from "./handler/structureHandler.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { Helper } from "./handler/helper.js";
import { FormControlType, Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";

type TunnelSize = {
    caption: string;
    width: number;
    height: number;
    limit: number;
};

export class Excavator implements iFeature {
    private static EXCAVATION_SIZES: TunnelSize[] = [
        { caption: "3x3", width: 3, height: 3, limit: 8 },
        { caption: "5x5", width: 5, height: 5, limit: 24 },
        { caption: "7x7", width: 7, height: 7, limit: 48 },
        { caption: "3x1", width: 3, height: 1, limit: 2 },
        { caption: "5x1", width: 5, height: 1, limit: 4 }
    ];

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
        this._settings = new Settings("excavator", player, [
            {
                id: "excavation_size",
                type: FormControlType.Dropdown,
                options: Excavator.EXCAVATION_SIZES.map((size) => size.caption),
                text: "",
                value: 0
            }
        ]);
        this._player = player;
    }

    public async onPlayerBreakBlock(location: Vector3, permutation: BlockPermutation) {
        if (this._player.tool.type !== ToolType.Pickaxe && this._player.tool.type !== ToolType.Shovel) return;
        if (this._player.isSneaking) return;

        const viewDirection: Vector3 = Helper.normalizeViewDirection(this._player.player.getViewDirection());
        const excavationSize = Excavator.EXCAVATION_SIZES[this._settings.get("excavation_size", 0) as number];
        const structure = new StructureHandler(
            this._player,
            location,
            permutation,
            ["excavator"],
            {
                from: {
                    x: viewDirection.x !== 0 ? 0 : -(excavationSize.width - 1) / 2,
                    y: viewDirection.y !== 0 ? 0 : -(excavationSize.height - 1) / 2,
                    z: viewDirection.z !== 0 ? 0 : -(excavationSize.width - 1) / 2
                },
                to: {
                    x: viewDirection.x !== 0 ? 0 : (excavationSize.width - 1) / 2,
                    y: viewDirection.y !== 0 ? 0 : (excavationSize.height - 1) / 2,
                    z: viewDirection.z !== 0 ? 0 : (excavationSize.width - 1) / 2
                }
            },
            false,
            excavationSize.limit
        );
        const structureRemoved = await structure.break(this._player.tool.type === ToolType.Shovel ? BreakingDirection.TopToBottom : BreakingDirection.NearestToFarthest);
    }
}
