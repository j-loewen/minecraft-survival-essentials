import { PlayerPermissionLevel, RawMessage, Vector3 } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { PlayerHandler } from "./handler/playerHandler.js";
import { WorldHandler } from "./handler/worldHandler.js";
import { Excavator } from "./excavator.js";
import { FormControl, FormControlType } from "./settings.js";
import { Lumberjack } from "./lumberjack.js";
import { Veinminer } from "./veinminer.js";
import { Builder } from "./builder.js";
import { DeathNote } from "./deathnote.js";
import { DurabilityWarning } from "./durabilitywarning.js";
import { Tickingarea } from "./tickingarea.js";
import { HotbarRestocker } from "./hotbarrestocker.js";
import { Farmer } from "./farmer.js";
import { StormChanneling } from "./stormchanneling.js";
import { SignHelper } from "./signhelper.js";

export abstract class Guidebook {
    public static async show(player: PlayerHandler) {
        const form = new ActionFormData();
        form.title({ translate: "byteforgelabs:guidebook.title" });

        const buttons: { id: string; text: string | RawMessage; icon?: string }[] = [];
        buttons.push({ id: "overview", text: { translate: "byteforgelabs:guidebook.overview.title" }, icon: "textures/icons/info.png" });
        buttons.push({ id: "settings", text: { translate: "byteforgelabs:guidebook.settings.title" }, icon: "textures/icons/settings.png" });
        if (player.permissionLevel >= PlayerPermissionLevel.Operator) {
            buttons.push({ id: "global", text: { translate: "byteforgelabs:guidebook.global.title" }, icon: "textures/icons/global.png" });
        }
        buttons.push({ id: "changelog", text: { translate: "byteforgelabs:guidebook.changelog.title" }, icon: "textures/icons/changelog.png" });
        buttons.push({ id: "feedback", text: { translate: "byteforgelabs:guidebook.feedback.title" }, icon: "textures/icons/feedback.png" });
        buttons.push({ id: "credits", text: { translate: "byteforgelabs:guidebook.credits.title" }, icon: "textures/icons/credits.png" });

        for (const button of buttons) {
            form.button(button.text, button.icon);
        }

        const res = await form.show(player.player);
        if (!res || res.canceled) return;

        const destination = buttons[res.selection ?? 0].id;

        switch (destination) {
            case "overview":
                Guidebook.overview(player);
                break;
            case "settings":
                Guidebook.settings(player);
                break;
            case "global":
                Guidebook.global(player);
                break;
            case "changelog":
                Guidebook.changelog(player);
                break;
            case "feedback":
                Guidebook.feedback(player);
                break;
            case "credits":
                Guidebook.credits(player);
                break;
        }
    }

    public static async settings(player: PlayerHandler) {
        const form = new ActionFormData();
        form.title({ translate: "byteforgelabs:guidebook.settings.title" });
        form.label({ translate: `byteforgelabs:guidebook.settings.description` });

        const buttons: { id: string; text: string | RawMessage; icon?: string }[] = [];

        const excavator = new Excavator(player);
        if (excavator.settings.isAvailable) {
            buttons.push({ id: "excavator", text: { translate: "byteforgelabs:guidebook.settings.feature.excavator" }, icon: "textures/icons/excavator.png" });
        }
        const lumberjack = new Lumberjack(player);
        if (lumberjack.settings.isAvailable) {
            buttons.push({ id: "lumberjack", text: { translate: "byteforgelabs:guidebook.settings.feature.lumberjack" }, icon: "textures/icons/lumberjack.png" });
        }
        const veinminer = new Veinminer(player);
        if (veinminer.settings.isAvailable) {
            buttons.push({ id: "veinminer", text: { translate: "byteforgelabs:guidebook.settings.feature.veinminer" }, icon: "textures/icons/veinminer.png" });
        }
        const builder = new Builder(player);
        if (builder.settings.isAvailable) {
            buttons.push({ id: "builder", text: { translate: "byteforgelabs:guidebook.settings.feature.builder" }, icon: "textures/icons/builder.png" });
        }
        const deathnote = new DeathNote(player);
        if (deathnote.settings.isAvailable) {
            buttons.push({ id: "deathnote", text: { translate: "byteforgelabs:guidebook.settings.feature.deathnote" }, icon: "textures/icons/death_note.png" });
        }
        const durabilitywarning = new DurabilityWarning(player);
        if (durabilitywarning.settings.isAvailable) {
            buttons.push({
                id: "durabilitywarning",
                text: { translate: "byteforgelabs:guidebook.settings.feature.durabilitywarning" },
                icon: "textures/icons/durabilitywarning.png"
            });
        }
        const tickingarea = new Tickingarea(player);
        if (tickingarea.settings.isAvailable) {
            buttons.push({ id: "tickingarea", text: { translate: "byteforgelabs:guidebook.settings.feature.tickingarea" }, icon: "textures/icons/tickingarea.png" });
        }
        const hotbarrestocker = new HotbarRestocker(player);
        if (hotbarrestocker.settings.isAvailable) {
            buttons.push({ id: "hotbarrestocker", text: { translate: "byteforgelabs:guidebook.settings.feature.hotbarrestocker" }, icon: "textures/icons/hotbarrestocker.png" });
        }
        const farmer = new Farmer(player);
        if (farmer.settings.isAvailable) {
            buttons.push({ id: "farmer", text: { translate: "byteforgelabs:guidebook.settings.feature.farmer" }, icon: "textures/icons/farmer.png" });
        }
        const stormChanneling = new StormChanneling(player);
        if (stormChanneling.settings.isAvailable) {
            buttons.push({ id: "stormchanneling", text: { translate: "byteforgelabs:guidebook.settings.feature.stormchanneling" }, icon: "textures/icons/stormchanneling.png" });
        }
        const signhelper = new SignHelper(player);
        if (signhelper.settings.isAvailable) {
            buttons.push({ id: "signhelper", text: { translate: "byteforgelabs:guidebook.settings.feature.signhelper" }, icon: "textures/icons/signhelper.png" });
        }

        buttons.push({ id: "back", text: { translate: "byteforgelabs:guidebook.back" } });

        for (const button of buttons) {
            form.button(button.text, button.icon);
        }

        const res = await form.show(player.player);
        if (res.canceled) return;

        const destination = buttons[res.selection ?? buttons.length - 1].id;
        switch (destination) {
            case "excavator":
                if ((await excavator.settings.show()).canceled) return;

                break;
            case "lumberjack":
                if ((await lumberjack.settings.show()).canceled) return;

                break;
            case "veinminer":
                if ((await veinminer.settings.show()).canceled) return;

                break;
            case "builder":
                if ((await builder.settings.show()).canceled) return;

                break;
            case "deathnote":
                if ((await deathnote.settings.show()).canceled) return;

                break;
            case "durabilitywarning":
                if ((await durabilitywarning.settings.show()).canceled) return;

                break;
            case "tickingarea":
                if ((await tickingarea.settings.show()).canceled) return;

                break;
            case "hotbarrestocker":
                if ((await hotbarrestocker.settings.show()).canceled) return;

                break;
            case "farmer":
                if ((await farmer.settings.show()).canceled) return;

                break;
            case "stormchanneling":
                if ((await stormChanneling.settings.show()).canceled) return;

                break;
            case "signhelper":
                if ((await signhelper.settings.show()).canceled) return;

                break;
        }

        Guidebook.show(player);
    }

    private static async overview(player: PlayerHandler) {
        const form = new ModalFormData();
        form.title({ translate: "byteforgelabs:guidebook.overview.title" });
        form.label({ translate: "byteforgelabs:guidebook.overview.description" });
        form.submitButton({ translate: "byteforgelabs:guidebook.back" });

        await form.show(player.player);
        Guidebook.show(player);
    }

    private static async feedback(player: PlayerHandler) {
        const form = new ModalFormData();
        form.title({ translate: "byteforgelabs:guidebook.feedback.title" });
        form.label({ translate: "byteforgelabs:guidebook.feedback.description" });
        form.submitButton({ translate: "byteforgelabs:guidebook.back" });

        await form.show(player.player);
        Guidebook.show(player);
    }

    private static async changelog(player: PlayerHandler) {
        const form = new ModalFormData();
        form.title({ translate: "byteforgelabs:guidebook.changelog.title" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.0" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.1-1.0.13" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.14-1.0.15" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.16" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.17-1.0.18" });
        form.label({ translate: "byteforgelabs:guidebook.changelog.v1.0.19" });
        form.submitButton({ translate: "byteforgelabs:guidebook.back" });

        await form.show(player.player);
        Guidebook.show(player);
    }

    private static async credits(player: PlayerHandler) {
        const form = new ModalFormData();
        form.title({ translate: "byteforgelabs:guidebook.credits.title" });
        form.label({ translate: "byteforgelabs:guidebook.credits.description" });
        form.submitButton({ translate: "byteforgelabs:guidebook.back" });

        await form.show(player.player);
        Guidebook.show(player);
    }

    private static async global(player: PlayerHandler) {
        const form = new ModalFormData();
        const world = WorldHandler.get();

        form.title({ translate: "byteforgelabs:guidebook.global.title" });
        const ctrls: FormControl[] = [
            {
                id: "--description--",
                type: FormControlType.Label,
                text: { translate: `byteforgelabs:guidebook.global.description` },
                value: ""
            }
        ];

        const excavator = new Excavator(player);
        ctrls.push(...excavator.settings.formGlobal());

        const lumberjack = new Lumberjack(player);
        ctrls.push(...lumberjack.settings.formGlobal());

        const veinminer = new Veinminer(player);
        ctrls.push(...veinminer.settings.formGlobal());

        const builder = new Builder(player);
        ctrls.push(...builder.settings.formGlobal());

        const deathnote = new DeathNote(player);
        ctrls.push(...deathnote.settings.formGlobal());

        const durabilitywarning = new DurabilityWarning(player);
        ctrls.push(...durabilitywarning.settings.formGlobal());

        const tickingarea = new Tickingarea(player);
        ctrls.push(...tickingarea.settings.formGlobal());

        const hotbarrestocker = new HotbarRestocker(player);
        ctrls.push(...hotbarrestocker.settings.formGlobal());

        const farmer = new Farmer(player);
        ctrls.push(...farmer.settings.formGlobal());

        const stormChanneling = new StormChanneling(player);
        ctrls.push(...stormChanneling.settings.formGlobal());

        const signhelper = new SignHelper(player);
        ctrls.push(...signhelper.settings.formGlobal());

        for (const ctrl of ctrls) {
            if (ctrl.type === FormControlType.Toggle) {
                form.toggle(ctrl.text, { defaultValue: ctrl.value as boolean });
            } else if (ctrl.type === FormControlType.Slider) {
                form.slider(ctrl.text, ctrl.min ?? 0, ctrl.max ?? 100, { defaultValue: ctrl.value as number, valueStep: ctrl.step ?? 1 });
            } else if (ctrl.type === FormControlType.Dropdown) {
                form.dropdown(ctrl.text, ctrl.options ?? [], { defaultValueIndex: ctrl.value as number });
            } else if (ctrl.type === FormControlType.TextField) {
                form.textField(ctrl.text, "", { defaultValue: ctrl.value as string });
            } else if (ctrl.type === FormControlType.Label) {
                form.label(ctrl.text);
            }
        }

        form.submitButton({ translate: "byteforgelabs:guidebook.save" });

        const result = await form.show(player.player);
        if (result.canceled) return;

        excavator.settings.saveGlobal(result.formValues ?? [], ctrls);
        lumberjack.settings.saveGlobal(result.formValues ?? [], ctrls);
        veinminer.settings.saveGlobal(result.formValues ?? [], ctrls);
        builder.settings.saveGlobal(result.formValues ?? [], ctrls);
        deathnote.settings.saveGlobal(result.formValues ?? [], ctrls);
        durabilitywarning.settings.saveGlobal(result.formValues ?? [], ctrls);
        tickingarea.settings.saveGlobal(result.formValues ?? [], ctrls);
        hotbarrestocker.settings.saveGlobal(result.formValues ?? [], ctrls);
        farmer.settings.saveGlobal(result.formValues ?? [], ctrls);
        stormChanneling.settings.saveGlobal(result.formValues ?? [], ctrls);
        signhelper.settings.saveGlobal(result.formValues ?? [], ctrls);

        Guidebook.show(player);
    }
}
