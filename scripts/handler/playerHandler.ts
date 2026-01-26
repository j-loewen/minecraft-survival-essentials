import { Dimension, EntityComponentTypes, EntityDamageCause, EquipmentSlot, GameMode, ItemStack, Player, PlayerPermissionLevel, Vector3, World } from "@minecraft/server";
import { ToolHandler } from "./toolHandler.js";
import { WeaponHandler } from "./weaponHandler.js";
import { InventoryHandler } from "./inventoryHandler.js";

/**
 * PlayerHandler - wrapper around a Player that exposes helpful handler
 * components and utility methods.
 *
 * Responsibilities include caching per-player handler instances, providing
 * access to tool/weapon/skillstone/inventory handlers, and convenience
 * methods for sending messages, running commands, and manipulating dynamic
 * properties.
 */
export class PlayerHandler {
    private static _players: { id: string; handler: PlayerHandler }[] = [];

    /**
     * Get or create a PlayerHandler for the given Player.
     *
     * @param player - The Player instance to wrap.
     * @returns {PlayerHandler} The cached or newly-created PlayerHandler.
     */
    public static get(player: Player): PlayerHandler {
        let handler = PlayerHandler._players.find((x) => x.id === player.id)?.handler;

        if (!handler) {
            handler = new PlayerHandler(player);
            PlayerHandler._players.push({ id: player.id, handler: handler });
        } else {
            handler.refresh();
        }

        return handler;
    }

    /**
     * Remove the cached PlayerHandler for the given player id.
     *
     * @param id - The player's unique id to remove from the cache.
     */
    public static remove(id: string) {
        const idx = PlayerHandler._players.findIndex((x) => x.id === id);
        if (idx >= 0) {
            PlayerHandler._players.splice(idx, 1);
        }
    }

    private _player: Player;
    public readonly tool: ToolHandler;
    public readonly weapon: WeaponHandler;
    public readonly inventory?: InventoryHandler;
    private _deathLocation?: { location: Vector3; dimension?: Dimension; causeOfDeath?: EntityDamageCause };

    /**
     * The underlying Minecraft Player instance.
     *
     * @returns {Player} The wrapped Player object.
     */
    public get player(): Player {
        return this._player;
    }

    /**
     * The dimension the player is currently in.
     *
     * @returns {Dimension}
     */
    public get dimension(): Dimension {
        return this._player.dimension;
    }

    /**
     * The player's current location.
     *
     * @returns {Vector3}
     */
    public get location(): Vector3 {
        return this._player.location;
    }

    /**
     * The player's permission level.
     *
     * @returns {PlayerPermissionLevel}
     */
    public get permissionLevel(): PlayerPermissionLevel {
        return this._player.playerPermissionLevel;
    }

    /**
     * The player's in-game name.
     *
     * @returns {string}
     */
    public get name(): string {
        return this._player.name;
    }

    /**
     * Whether the player is currently sneaking.
     *
     * @returns {boolean}
     */
    public get isSneaking(): boolean {
        return this._player.isSneaking;
    }

    /**
     * The index of the currently selected hotbar slot (0-8).
     *
     * @returns {number}
     */
    public get selectedSlotIndex(): number {
        return this._player.selectedSlotIndex;
    }

    /**
     * The player's last recorded death location, dimension, and cause of death.
     *
     * @returns An object containing location, dimension, and causeOfDeath, or undefined if not set.
     */
    public get deathLocation(): { location: Vector3; dimension?: Dimension; causeOfDeath?: EntityDamageCause } | undefined {
        if (!this._deathLocation) {
            this._deathLocation = JSON.parse(this._player.getDynamicProperty("death-location") as string) || undefined;
        }

        return this._deathLocation;
    }

    /**
     * The item currently equipped in the player's mainhand.
     *
     * @returns {ItemStack | undefined}
     */
    public get mainhand(): ItemStack | undefined {
        return this._player.getComponent(EntityComponentTypes.Equippable)?.getEquipment(EquipmentSlot.Mainhand);
    }

    /**
     * The item currently equipped in the player's offhand.
     *
     * @returns {ItemStack | undefined}
     */
    public get offhand(): ItemStack | undefined {
        return this._player.getComponent(EntityComponentTypes.Equippable)?.getEquipment(EquipmentSlot.Offhand);
    }

    /**
     * Create a PlayerHandler for a player and initialize sub-handlers.
     *
     * @param player - The Player instance to wrap.
     */
    constructor(player: Player) {
        this._player = player;
        this.tool = new ToolHandler(this._player, EquipmentSlot.Mainhand);
        this.weapon = new WeaponHandler(this._player, EquipmentSlot.Mainhand);
        if (this._player.getComponent(EntityComponentTypes.Inventory)?.container) {
            this.inventory = new InventoryHandler(this._player.getComponent(EntityComponentTypes.Inventory)?.container!);
        }
    }

    /**
     * Refresh all sub-handlers (tool, weapon, permit) to pick up any changes
     * to the player's equipment or state.
     */
    public refresh() {
        this.tool.refresh();
        this.weapon.refresh();
    }

    /**
     * Get the player's current game mode.
     *
     * @returns {GameMode}
     */
    public getGameMode(): GameMode {
        return this._player.getGameMode();
    }

    /**
     * Get a component off the underlying Player.
     * @param component - Component type or string key to retrieve.
     *
     * @returns The component instance or undefined if not present.
     */
    public getComponent<T>(component: EntityComponentTypes | string): T | undefined {
        return this._player.getComponent(component) as T;
    }

    /**
     * Play a sound for the player at the provided location or the player's
     * current location if none is provided.
     *
     * @param sound - Sound event identifier string.
     * @param location - Optional Vector3 location to play the sound at.
     */
    public playSound(sound: string, location?: Vector3) {
        this._player.playSound(sound, { location: location ?? this._player.location });
    }

    /**
     * Send a chat message to the player.
     *
     * @param msg - Message object (can be a translation object or string).
     */
    public showChatMessage(msg: any) {
        this._player.sendMessage(msg);
    }

    /**
     * Send an actionbar message to all players (command uses @a). Use
     * `showActionbarMessage` to target the current player only.
     *
     * @param msg - Message object or string.
     */
    public sendActionbarMessage(msg: any) {
        this._player.runCommand(`title @a actionbar ${msg}`);
    }

    /**
     * Show an actionbar message to this player.
     *
     * @param msg - Message object or string.
     */
    public showActionbarMessage(msg: any) {
        this._player.runCommand(`title @s actionbar ${msg}`);
    }

    /**
     * Fade the player's camera to black briefly.
     */
    public blackout() {
        this._player.runCommand(`camera @s fade time 1 1 1`);
    }

    /**
     * Display a title and optional subtitle to the player with timing
     * parameters.
     *
     * @param title - Main title text.
     * @param subtitle - Optional subtitle text.
     * @param fadeIn - Ticks for fade-in (default 10).
     * @param stay - Ticks to display (default 70).
     * @param fadeOut - Ticks for fade-out (default 20).
     */
    public showTitleMessage(title: string, subtitle: string = "", fadeIn: number = 10, stay: number = 70, fadeOut: number = 20) {
        this._player.runCommand(`title @s subtitle ${subtitle}`);
        this._player.runCommand(`title @s times ${fadeIn} ${stay} ${fadeOut}`);
        this._player.runCommand(`title @s title ${title}`);
        this._player.runCommand(`title @s reset`);
    }

    /**
     * Set a dynamic property on the player entity.
     *
     * @param id - The property key.
     * @param value - The property value (boolean | number | string | Vector3).
     */
    public setDynamicProperty(id: string, value?: boolean | number | string | Vector3) {
        this._player.setDynamicProperty(id, value);
    }

    /**
     * Get a dynamic property from the player, returning a default value if
     * the property is not set.
     *
     * @param id - The property key.
     * @param def - Default value to return when the property is undefined.
     * @returns The property value or the provided default.
     */
    public getDynamicProperty(id: string, def?: boolean | number | string | Vector3): boolean | number | string | Vector3 | undefined {
        const res = this._player.getDynamicProperty(id);
        if (res !== undefined) return res;
        return def;
    }

    /**
     * Record the player's last death location, dimension, and cause of death
     *
     * @param location
     * @param dimension
     * @param causeOfDeath
     */
    public setDeathLocation(location: Vector3, dimension?: Dimension, causeOfDeath?: EntityDamageCause) {
        this._deathLocation = { location: location, dimension: dimension, causeOfDeath: causeOfDeath };
        this._player.setDynamicProperty("death-location", JSON.stringify(this._deathLocation));
    }

    /**
     * Clear the player's recorded death location.
     */
    public clearDeathLocation() {
        this._deathLocation = undefined;
        this._player.setDynamicProperty("death-location", undefined);
    }
}
