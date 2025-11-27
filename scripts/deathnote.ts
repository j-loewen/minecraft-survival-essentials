import { PlayerHandler } from "./handler/playerHandler.js";
import { Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";
import { ItemStack, world } from "@minecraft/server";

export class DeathNote implements iFeature {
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
        this._settings = new Settings("deathnote", player, []);
        this._player = player;
    }

    private _getDateTime(): string {
        const daytime = world.getTimeOfDay() + 6000;
        const datetime = new Date(daytime * 3.6 * 1000);
        const hours = datetime.getHours() < 10 ? "0" + datetime.getHours() : datetime.getHours();
        const minutes = datetime.getMinutes() < 10 ? "0" + datetime.getMinutes() : datetime.getMinutes();

        return `Day ${world.getDay()}, Time ${hours}:${minutes}`;
    }

    public async onPlayerSpawn() {
        if (this._player.deathLocation) {
            const stack = new ItemStack("byteforgelabs:death_note", 1);
            stack.nameTag = `§4Death Note (${this._player.name})§r`;
            stack.setLore([
                `§f${this._getDateTime()}§r`,
                `§7Dimension: ${
                    this._player.deathLocation.dimension?.id === "minecraft:overworld"
                        ? "Overworld"
                        : this._player.deathLocation.dimension?.id === "minecraft:the_nether"
                          ? "Nether"
                          : this._player.deathLocation.dimension?.id === "minecraft:the_end"
                            ? "The End"
                            : "Unknown"
                }§r`,
                `§7- X: ${Math.floor(this._player.deathLocation.location.x)}§r`,
                `§7- Y: ${Math.floor(this._player.deathLocation.location.y)}§r`,
                `§7- Z: ${Math.floor(this._player.deathLocation.location.z)}§r`,
                `§fCause of Death: ${this._player.deathLocation.causeOfDeath ? this._player.deathLocation.causeOfDeath.toString() : "Unknown"}§r`
            ]);

            this._player.inventory.addItem(stack);
            this._player.clearDeathLocation();
        }
    }
}
