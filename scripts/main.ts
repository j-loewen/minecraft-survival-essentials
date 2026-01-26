import {
    CommandPermissionLevel,
    CustomCommand,
    CustomCommandOrigin,
    CustomCommandResult,
    CustomCommandStatus,
    EntityDieAfterEvent,
    EntityHurtAfterEvent,
    ItemUseAfterEvent,
    Player,
    PlayerBreakBlockAfterEvent,
    PlayerHotbarSelectedSlotChangeAfterEvent,
    PlayerInteractWithBlockAfterEvent,
    PlayerInteractWithBlockBeforeEvent,
    PlayerInventoryItemChangeAfterEvent,
    PlayerLeaveAfterEvent,
    PlayerPlaceBlockAfterEvent,
    PlayerSpawnAfterEvent,
    system,
    world
} from "@minecraft/server";
import { Guidebook } from "./guidebook.js";
import { PlayerHandler } from "./handler/playerHandler.js";
import { Excavator } from "./excavator.js";
import { Lumberjack } from "./lumberjack.js";
import { Veinminer } from "./veinminer.js";
import { Builder } from "./builder.js";
import { MinecraftEntityTypes } from "@minecraft/vanilla-data";
import { DeathNote } from "./deathnote.js";
import { DurabilityWarning } from "./durabilitywarning.js";
import { HotbarRestocker } from "./hotbarrestocker.js";
import { Farmer } from "./farmer.js";
import { StormChanneling } from "./stormchanneling.js";
import { SignHelper } from "./signhelper.js";

system.beforeEvents.startup.subscribe((startupEvent) => {
    //https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.CustomCommandRegistry.html

    const settingsCommand: CustomCommand = {
        name: "se:settings",
        description: "Open the Survival Essentials settings menu.",
        permissionLevel: CommandPermissionLevel.Any,
        cheatsRequired: false
    };

    startupEvent.customCommandRegistry.registerCommand(settingsCommand, (origin: CustomCommandOrigin, args: []) => {
        if (origin.sourceEntity?.typeId !== MinecraftEntityTypes.Player) return;

        const player = PlayerHandler.get(origin.sourceEntity as Player);

        system.run(() => {
            Guidebook.show(player);
        });

        const result: CustomCommandResult = {
            status: CustomCommandStatus.Success
        };

        return result;
    });
});

//Books https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.ItemBookComponent.html

world.afterEvents.worldLoad.subscribe(() => {
    world.afterEvents.playerBreakBlock.subscribe(async (event: PlayerBreakBlockAfterEvent) => {
        const player = PlayerHandler.get(event.player);
        if (!player) return;

        const excavator = new Excavator(player);
        if (excavator.isEnabled) {
            await excavator.onPlayerBreakBlock(event.block.location, event.brokenBlockPermutation);
        }

        const lumberjack = new Lumberjack(player);
        if (lumberjack.isEnabled) {
            await lumberjack.onPlayerBreakBlock(event.block.location, event.brokenBlockPermutation);
        }

        const veinminer = new Veinminer(player);
        if (veinminer.isEnabled) {
            await veinminer.onPlayerBreakBlock(event.block.location, event.brokenBlockPermutation);
        }

        const farmer = new Farmer(player);
        if (farmer.isEnabled) {
            await farmer.onPlayerBreakBlock(event.block.location, event.brokenBlockPermutation);
        }

        const durabilitywarning = new DurabilityWarning(player);
        if (durabilitywarning.isEnabled) {
            await durabilitywarning.onPlayerBreakBlock();
        }
    });

    world.afterEvents.playerInteractWithBlock.subscribe(async (event: PlayerInteractWithBlockAfterEvent) => {
        const player = PlayerHandler.get(event.player);
        if (!player) return;

        const durabilitywarning = new DurabilityWarning(player);
        if (durabilitywarning.isEnabled) {
            await durabilitywarning.onPlayerBreakBlock();
        }
    });

    world.beforeEvents.playerInteractWithBlock.subscribe(async (event: PlayerInteractWithBlockBeforeEvent) => {
        const player = PlayerHandler.get(event.player);
        if (!player) return;

        const signhelper = new SignHelper(player);
        if (signhelper.isEnabled) {
            await signhelper.onPlayerInteractWithBlock(event);
        }
    });

    world.afterEvents.playerHotbarSelectedSlotChange.subscribe((event: PlayerHotbarSelectedSlotChangeAfterEvent) => {
        const player = PlayerHandler.get(event.player);
    });

    world.afterEvents.playerInventoryItemChange.subscribe(
        (event: PlayerInventoryItemChangeAfterEvent) => {
            const player = PlayerHandler.get(event.player);
        },
        {
            ignoreQuantityChange: true
        }
    );

    world.afterEvents.playerPlaceBlock.subscribe(async (event: PlayerPlaceBlockAfterEvent) => {
        const player = PlayerHandler.get(event.player);

        const hotbarRestocker = new HotbarRestocker(player);
        if (hotbarRestocker.isEnabled) {
            await hotbarRestocker.onPlayerPlaceBlockOrUseItem();
        }

        const builder = new Builder(player);
        if (builder.isEnabled) {
            await builder.onPlayerPlaceBlock();
        }
    });

    world.afterEvents.playerLeave.subscribe((event: PlayerLeaveAfterEvent) => {
        PlayerHandler.remove(event.playerId);
    });

    world.afterEvents.playerSpawn.subscribe(async (event: PlayerSpawnAfterEvent) => {
        const player = PlayerHandler.get(event.player);

        const deathnote = new DeathNote(player);
        if (deathnote.isEnabled) {
            await deathnote.onPlayerSpawn();
        }

        if (player.getDynamicProperty("byteforgelabs:has_received_guidebook", false) !== true) {
            player.inventory?.add("byteforgelabs:survival_essentials_guidebook", 1);
            player.setDynamicProperty("byteforgelabs:has_received_guidebook", true);
        }
    });

    world.afterEvents.entityDie.subscribe(async (event: EntityDieAfterEvent) => {
        if (event.deadEntity.typeId === MinecraftEntityTypes.Player) {
            const player = PlayerHandler.get(event.deadEntity as Player);

            player.setDeathLocation(event.deadEntity.location, event.deadEntity.dimension, event.damageSource?.cause);
        }

        if (event.damageSource.damagingEntity?.typeId === MinecraftEntityTypes.Player) {
            const player = PlayerHandler.get(event.damageSource.damagingEntity as Player);

            const durabilitywarning = new DurabilityWarning(player);
            if (durabilitywarning.isEnabled) {
                await durabilitywarning.onPlayerBreakBlock();
            }
        }
    });

    world.afterEvents.entityHurt.subscribe(async (event: EntityHurtAfterEvent) => {
        if (event.damageSource.damagingEntity?.typeId === MinecraftEntityTypes.Player) {
            const player = PlayerHandler.get(event.damageSource.damagingEntity as Player);

            const durabilitywarning = new DurabilityWarning(player);
            if (durabilitywarning.isEnabled) {
                await durabilitywarning.onPlayerBreakBlock();
            }
        }
    });

    world.afterEvents.itemUse.subscribe(async (event: ItemUseAfterEvent) => {
        if (event.source.typeId !== MinecraftEntityTypes.Player) return;
        const player = PlayerHandler.get(event.source as Player);

        if (event.itemStack.type.id === "byteforgelabs:survival_essentials_guidebook") {
            Guidebook.show(player);
        }

        const stormChanneling = new StormChanneling(player);
        if (stormChanneling.isEnabled) {
            await stormChanneling.onPlayerPlaceBlockOrUseItem();
        }
    });

    world.afterEvents.itemCompleteUse.subscribe(async (event: ItemUseAfterEvent) => {
        if (event.source.typeId !== MinecraftEntityTypes.Player) return;
        const player = PlayerHandler.get(event.source as Player);

        const hotbarRestocker = new HotbarRestocker(player);
        if (hotbarRestocker.isEnabled) {
            await hotbarRestocker.onPlayerPlaceBlockOrUseItem();
        }
    });
});
