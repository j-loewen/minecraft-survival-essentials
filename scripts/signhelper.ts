import { PlayerHandler } from "./handler/playerHandler.js";
import { Settings } from "./settings.js";
import { iFeature } from "./ifeature.js";
import { MinecraftItemTypes } from "@minecraft/vanilla-data";
import { BlockComponentTypes, BlockSignComponent, PlayerInteractWithBlockBeforeEvent, system } from "@minecraft/server";

const CHARACTERS: { [key: string]: string } = {
    "0": "  ▄▀▄ \n █   █\n █   █\n  ▀▄▀ ",
    "1": "  ▄█   \n   █  \n   █  \n  ▄█▄ ",
    "2": " ▄▀▄ \n     █\n ▄▀ \n█▄▄",
    "3": "▄▀▄ \n  ▄▀\n    █\n▀▄▀ ",
    "4": "  ▄█ \n █ █ \n █▄█  \n   █",
    "5": "█▀▀\n █▄▄ \n     █\n ▀▄▀ ",
    "6": "  ▄▀▄  \n    █▄▄     \n █   █ \n ▀▄▀ ",
    "7": "▀▀█\n   █\n  █ \n █  ",
    "8": "▄▀▄ \n▀▄▀ \n █   █  \n▀▄▀ ",
    "9": " ▄▀▄ \n █   █ \n     ▀▀█    \n  ▀▄▀  ",
    A: "  ▄█▄  \n █   █ \n  █|█|█  \n █   █ ",
    B: "█▀▄\n█▄▀\n  █  █  \n█▄▀",
    C: "▄▀▄\n█     \n█     \n▀▄▀",
    D: " █▀▄ \n █   █\n █   █\n █▄▀ ",
    E: " █▀█\n █▄  \n  █▀   \n █▄█",
    F: " █▀█ \n █.     \n█▀  \n █.     ",
    G: "  ▄▀▄  \n█      \n █ ▀█  \n  ▀▄█  ",
    H: " █|  |█\n █|▄|█\n █|▀|█\n █|  |█",
    I: "   █   \n   █   \n   █   \n   █   ",
    J: "     █\n     █\n █   █ \n  ██  ",
    K: " █   █\n █▄▀ \n █▀▄ \n █   █",
    L: " █     \n █     \n █     \n █.▄█",
    M: " █    █\n █▌ ▐█\n █ █ █\n █    █",
    N: " █   █\n ██ █\n █ ██\n █   █",
    O: "  ▄▀▄  \n █    █ \n █    █ \n  ▀▄▀  ",
    P: " █|▀▄ \n █|   █\n █|▄▀ \n █      ",
    Q: "  ▄▀▄  \n █    █ \n █    █ \n   ▀▄█▄ ",
    R: " █|▀▄ \n █|   █\n █|▄▀ \n  █   █  ",
    S: "▄▀█\n█▄   \n   ▀█\n █▄'▀ ",
    T: " █|█|█\n   █  \n   █  \n   █  ",
    U: " █   █\n █   █\n █   █\n  ▀▄▀ ",
    V: " █   █\n █   █\n  █ █ \n   █  ",
    W: " █     █\n █ ▄ █\n █ █ █\n  █▀█ ",
    X: " █   █\n  █ █ \n  █ █ \n █   █",
    Y: " █   █\n  █ █ \n   █  \n   █  ",
    Z: "█.▀█\n   █  \n  █    \n█▄.█",
    "+": "▄\n▄█▄\n▀█▀\n▀",
    "-": "\n▄▄▄\n▀▀▀",
    "!": "█\n█\n█\n▄",
    "?": " ▄▀▄ \n       █ \n   █'▀ \n▄ "
};

export class SignHelper implements iFeature {
    //Signs https://jaylydev.github.io/scriptapi-docs/latest/classes/_minecraft_server.BlockSignComponent.html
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
        this._settings = new Settings("signhelper", player, []);
        this._player = player;
    }

    public async onPlayerInteractWithBlock(e: PlayerInteractWithBlockBeforeEvent) {
        if (this._player.mainhand?.type.id !== MinecraftItemTypes.Stick) return;
        if (!e.block) return;

        const sign = e.block.getComponent(BlockComponentTypes.Sign) as BlockSignComponent;
        if (!sign || sign.isWaxed) return;

        const dyeColor = sign.getTextDyeColor();
        const text = sign.getText();
        if (text === undefined || text?.length === 0) return;

        if (!CHARACTERS.hasOwnProperty(text.trim().toUpperCase())) return;

        e.cancel = true;

        system.run(() => {
            sign.setText(CHARACTERS[text.trim().toUpperCase()]);
            sign.setTextDyeColor(dyeColor);

            //Mojangles
            //ÀÁÂÈÊËÍÓÔÕÚßãõğİ
            // ıŒœŞşŴŵžȇ§©�����
            //  !"#$%&'()*+,-./
            // 0123456789:;<=>?
            // @ABCDEFGHIJKLMNO
            // PQRSTUVWXYZ[\]^_
            // `abcdefghijklmno
            // pqrstuvwxyz{|}~⌂
            // ÇüéâäàåçêëèïîìÄÅ
            // ÉæÆôöòûùÿÖÜø£Ø×ƒ
            // áíóúñÑªº¿®¬½¼¡«»
            // ░▒▓│┤╡╢╖╕╣║╗╝╜╛┐
            // └┴┬├─┼╞╟╚╔╩╦╠═╬╧
            // ╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀
            // αβΓπΣσμτΦΘΩδ∞∅∈∩
            // ≡±≥≤⌠⌡÷≈°∙·√ⁿ²■
        });
    }
}
