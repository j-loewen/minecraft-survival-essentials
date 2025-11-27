import { RawMessage, Vector3 } from "@minecraft/server";
import { PlayerHandler } from "./handler/playerHandler.js";
import { WorldHandler } from "./handler/worldHandler.js";
import { ModalFormData, ModalFormResponse } from "@minecraft/server-ui";

export enum FormControlType {
    Button,
    Toggle,
    Slider,
    Dropdown,
    TextField,
    Label
}

export type FormControl = {
    id: string;
    type: FormControlType;
    text: string | RawMessage;
    icon?: string;
    options?: string[];
    min?: number;
    max?: number;
    step?: number;
    value: boolean | number | string | Vector3;
};

export class Settings {
    private _feature: string;
    private _local: FormControl[];
    private _player: PlayerHandler;
    private _world: WorldHandler;
    private _enabled: boolean = false;
    private _available: boolean = false;

    public get isEnabled(): boolean {
        return this._enabled;
    }

    public get isAvailable(): boolean {
        return this._available;
    }

    constructor(feature: string, player: PlayerHandler, local: FormControl[]) {
        this._feature = `${feature}`;
        this._local = [
            {
                id: `--description--`,
                type: FormControlType.Label,
                text: { translate: `byteforgelabs:guidebook.settings.feature.${this._feature}.description` },
                value: ""
            },
            {
                id: `${this._feature}`,
                type: FormControlType.Toggle,
                text: { translate: `byteforgelabs:guidebook.settings.feature.activate` },
                value: false
            },
            ...local
        ];
        this._player = player;
        this._world = WorldHandler.get();

        for (const ctrl of this._local) {
            if (ctrl.text === "") ctrl.text = { translate: `byteforgelabs:guidebook.settings.feature.${this._feature}.${ctrl.id}` };
        }

        this.load();
    }

    private load() {
        this._available = Boolean(this._world.getDynamicProperty(`feature.${this._feature}`, false));

        for (const ctrl of this._local) {
            if (ctrl.id === this._feature) {
                ctrl.value = this._player.getDynamicProperty(`feature.${this._feature}`, ctrl.value) || ctrl.value;
                this._enabled = this._available && Boolean(ctrl.value);
                continue;
            }

            ctrl.value = this._player.getDynamicProperty(`feature.${this._feature}.${ctrl.id}`, ctrl.value) || ctrl.value;
        }
    }

    public get(id: string, defaultValue: boolean | number | string | Vector3): boolean | number | string | Vector3 {
        const control = this._local.find((ctrl) => ctrl.id === id);
        return control ? control.value : defaultValue;
    }

    public saveGlobal(data: (string | number | boolean | undefined)[], controls: FormControl[]) {
        for (let i = 0; i < controls.length; i++) {
            if (controls[i].id === this._feature) {
                this._available = Boolean(data[i]);
                this._world.setDynamicProperty(`feature.${this._feature}`, this._available);

                break;
            }
        }
    }

    public formGlobal(): FormControl[] {
        return [
            {
                id: `${this._feature}`,
                type: FormControlType.Toggle,
                text: { translate: `byteforgelabs:guidebook.settings.feature.${this._feature}` },
                value: this._available
            }
        ];
    }

    public onSave?(): void;

    public async show(): Promise<ModalFormResponse> {
        const form = new ModalFormData();

        form.title({ translate: `byteforgelabs:guidebook.settings.feature.${this._feature}.title` });

        for (const ctrl of this._local) {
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

        const res = await form.show(this._player.player);
        if (res.canceled) return res;

        for (let i = 0; i < this._local.length; i++) {
            if (this._local[i].type === FormControlType.Slider) {
                this._local[i].value = Number(res.formValues?.[i]);
            } else if (this._local[i].type === FormControlType.Toggle) {
                this._local[i].value = Boolean(res.formValues?.[i]);
            } else if (this._local[i].type === FormControlType.Dropdown) {
                this._local[i].value = Number(res.formValues?.[i]);
            } else if (this._local[i].type === FormControlType.TextField) {
                this._local[i].value = String(res.formValues?.[i]);
            }

            if (this._local[i].id === this._feature) {
                this._enabled = Boolean(this._local[i].value);
                this._player.setDynamicProperty(`feature.${this._feature}`, this._enabled);
                continue;
            }

            if (this._local[i].type === FormControlType.Label) continue;
            this._player.setDynamicProperty(`feature.${this._feature}.${this._local[i].id}`, this._local[i].value);
        }

        if (this.onSave) this.onSave();

        return res;
    }
}
