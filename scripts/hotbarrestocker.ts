import { PlayerHandler } from "./handler/playerHandler.js";
import { Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";
import { InventorySearchMode } from "./handler/inventoryHandler.js";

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
        const idx = this._player.selectedSlotIndex;
        const stack = this._player.inventory?.get(idx);
        if (!stack) return;
        if (stack.maxAmount <= 1 || stack.amount > stack.maxAmount / 4) return;

        const fromIdx = this._player.inventory?.find(stack.type, [0, 1, 2, 3, 4, 5, 6, 7, 8], InventorySearchMode.Exclude);
        if (!fromIdx) return;
        const fromStack = this._player.inventory?.get(fromIdx);
        if (!fromStack) return;

        const transferAmount = Math.min(fromStack.amount, stack.maxAmount - stack.amount);
        stack.amount += transferAmount;
        this._player.inventory?.set(idx, stack);
        if (fromStack.amount - transferAmount <= 0) {
            this._player.inventory?.set(fromIdx, undefined);
        } else {
            fromStack.amount -= transferAmount;
            this._player.inventory?.set(fromIdx, fromStack);
        }
    }
}
