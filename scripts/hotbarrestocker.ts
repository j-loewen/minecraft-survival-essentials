import { PlayerHandler } from "./handler/playerHandler.js";
import { Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";

export class HotbarRestocker implements iFeature {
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
        this._settings = new Settings("hotbarrestocker", player, []);
        this._player = player;
    }

    public async onPlayerPlaceBlockOrUseItem() {
        const idx = this._player.inventory.selected;
        const slot = this._player.inventory.getSlot(idx);
        if (!slot) return;
        const stack = slot.getItem();
        if (!stack) return;
        if (stack.maxAmount <= 1 || stack.amount > stack.maxAmount / 4) return;

        const fromIdx = this._player.inventory.findItem(stack.type, false, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
        if (fromIdx < 0) return;
        const fromSlot = this._player.inventory.getSlot(fromIdx);
        if (!fromSlot) return;
        const fromStack = fromSlot.getItem();
        if (!fromStack) return;

        const transferAmount = Math.min(fromStack.amount, stack.maxAmount - stack.amount);
        stack.amount += transferAmount;
        this._player.inventory.setItem(idx, stack);
        if (fromStack.amount - transferAmount <= 0) {
            this._player.inventory.setItem(fromIdx, undefined);
        } else {
            fromStack.amount -= transferAmount;
            this._player.inventory.setItem(fromIdx, fromStack);
        }
    }
}
