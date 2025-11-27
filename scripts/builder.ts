import { MinecraftBlockTypes } from "@minecraft/vanilla-data";
import { PlayerHandler } from "./handler/playerHandler.js";
import { Helper } from "./handler/helper.js";
import { Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";

export class Builder implements iFeature {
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
        this._settings = new Settings("builder", player, []);
        this._player = player;
    }

    public async onPlayerPlaceBlock() {
        let isBlockType = false;
        let slotIndx = -1;
        let checkedSlots: number[] = [this._player.player.selectedSlotIndex];

        while (isBlockType !== true) {
            if (checkedSlots.length >= 9) return;

            slotIndx = Helper.getRandomInt(0, 8);
            if (checkedSlots.includes(slotIndx)) continue;
            checkedSlots.push(slotIndx);

            const slot = this._player.inventory.getSlot(slotIndx);
            if (!slot) continue;

            const stack = slot.getItem();
            if (!stack) continue;

            isBlockType = Object.values<string>(MinecraftBlockTypes).includes(stack.type.id);
        }

        this._player.inventory.swapItems(this._player.inventory.selected, slotIndx);
    }
}
