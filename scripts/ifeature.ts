import { Settings } from "./settings.js";

export interface iFeature {
    get settings(): Settings;
    get isEnabled(): boolean;
    get isAvailable(): boolean;
}
