import { ToolType } from "./handler/toolHandler.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { FormControlType, Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";
import { WeaponType } from "./handler/weaponHandler.js";
import { Colour } from "./handler/colour.js";

export class DurabilityWarning implements iFeature {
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
        this._settings = new Settings("durabilitywarning", player, [
            {
                id: "durability_threshold",
                type: FormControlType.Slider,
                min: 10,
                max: 50,
                step: 10,
                text: "",
                value: 30
            }
        ]);
        this._player = player;
    }

    public async onPlayerBreakBlock() {
        if (this._player.tool.type === ToolType.None && this._player.weapon.type === WeaponType.None) return;

        const durabilityThreshold = this._settings.get("durability_threshold", 30) as number;

        if (this._player.tool.type !== ToolType.None) {
            if (this._player.tool.durability + 1 <= durabilityThreshold) {
                this._player.showActionbarMessage(
                    `${Colour.Gold}${this._player.tool.type} ${Colour.Red}durability low! ${Colour.Gold}${this._player.tool.durability + 1}${Colour.Red} of ${this._player.tool.maxDurability} remaining.`
                );
            }
        } else if (this._player.weapon.type !== WeaponType.None) {
            if (this._player.weapon.durability + 1 <= durabilityThreshold) {
                this._player.showActionbarMessage(
                    `${Colour.Gold}${this._player.weapon.type} ${Colour.Red}durability low! ${Colour.Gold}${this._player.weapon.durability + 1}${Colour.Red} of ${this._player.weapon.maxDurability} remaining.`
                );
            }
        }
    }
}
