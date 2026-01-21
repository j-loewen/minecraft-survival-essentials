import { BlockPermutation, system, Vector3, WeatherType } from "@minecraft/server";
import { ToolType } from "./handler/toolHandler.js";
import { BreakingDirection, StructureHandler } from "./handler/structureHandler.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { Helper } from "./handler/helper.js";
import { FormControlType, Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";
import { WeaponType } from "./handler/weaponHandler.js";
import { MinecraftDimensionTypes } from "@minecraft/vanilla-data";

export class StormChanneling implements iFeature {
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
        this._settings = new Settings("stormchanneling", player, []);
        this._player = player;
    }

    public async onPlayerPlaceBlockOrUseItem() {
        if (this._player.dimension.id !== MinecraftDimensionTypes.Overworld) return;
        if (this._player.location.y < this._player.dimension.heightRange.max) return;
        if (this._player.weapon.type !== WeaponType.Trident) return;
        if (this._player.weapon.channeling <= 0) return;

        const viewDirection: Vector3 = Helper.normalizeViewDirection(this._player.player.getViewDirection());
        if (viewDirection.y === 1) {
            this._player.weapon.damage(150);
            this._player.dimension.setWeather(WeatherType.Thunder);
        }
    }
}
