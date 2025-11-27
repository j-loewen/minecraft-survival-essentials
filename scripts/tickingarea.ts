import { PlayerHandler } from "./handler/playerHandler.js";
import { FormControlType, Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";

export class Tickingarea implements iFeature {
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
        this._settings = new Settings("tickingarea", player, [
            {
                id: "size",
                type: FormControlType.Dropdown,
                options: ["1x1", "3x3", "5x5", "7x7", "9x9"],
                text: "",
                value: 0
            }
        ]);
        this._player = player;
        this._settings.onSave = this.onPlayerSaveSettings.bind(this);
    }

    public async onPlayerSaveSettings() {
        const size = this._settings.get("size", 0) as number;
        const preload = true;
        const areaName = `se:${this._player.name}`;

        this._player.player.runCommand(`/tickingarea remove "${areaName}"`);
        if (!this.isEnabled || size === 0) {
            this._player.showActionbarMessage(`§aTicking area removed.`);
            return;
        }

        const result = this._player.player.runCommand(
            `/tickingarea add circle ${this._player.player.location.x} ${this._player.player.location.y} ${this._player.player.location.z} ${size} "${areaName}" ${preload}`
        );

        if (result.successCount > 0) {
            this._player.showActionbarMessage(`§aTicking area of size ${size * 2 + 1}x${size * 2 + 1} created.`);
        } else {
            this._player.showActionbarMessage(`§cFailed to create ticking area.`);
        }
    }
}
