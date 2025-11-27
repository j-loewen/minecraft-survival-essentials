import { MinecraftBlockTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";
import { Helper } from "./helper.js";

export type Drop = {
    item: string;
    amount: number;
    xp: number;
};

export abstract class DropsHandler {
    /**
     * Calculate the drops for a block based on its type, silk touch, and fortune level.
     *
     * @param type - The block's type.
     * @param silktouch - The silk touch level of the tool used (0 or 1).
     * @param fortune - The fortune level of the tool used (0, 1, 2, or 3).
     * @returns {Drop[]} An array containing the item, amount, and XP drops, or an empty array if no drops are found.
     */
    public static getForBlock(type: MinecraftBlockTypes | string, silktouch: number = 0, fortune: number = 0): Drop[] {
        //https://minecraft.wiki/w/Drops#Block_drops
        const res: Drop[] = [];

        if (silktouch) {
            switch (type as MinecraftBlockTypes) {
                case MinecraftBlockTypes.LitRedstoneOre:
                    res.push({ item: MinecraftBlockTypes.RedstoneOre, amount: 1, xp: 0 });

                    break;
                case MinecraftBlockTypes.LitDeepslateRedstoneOre:
                    res.push({ item: MinecraftBlockTypes.DeepslateRedstoneOre, amount: 1, xp: 0 });

                    break;
                default:
                    res.push({ item: type, amount: 1, xp: 0 });
            }
        } else {
            switch (type as MinecraftBlockTypes) {
                case MinecraftBlockTypes.CoalOre:
                case MinecraftBlockTypes.DeepslateCoalOre:
                    res.push({
                        item: MinecraftItemTypes.Coal,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: Helper.getRandomInt(0, 2)
                    });

                    break;
                case MinecraftBlockTypes.CopperOre:
                case MinecraftBlockTypes.DeepslateCopperOre:
                    res.push({
                        item: MinecraftItemTypes.RawCopper,
                        amount: Helper.calculateFortuneAmount(Helper.getRandomInt(2, 5), fortune),
                        xp: 0
                    });

                    break;
                case MinecraftBlockTypes.DiamondOre:
                case MinecraftBlockTypes.DeepslateDiamondOre:
                    res.push({
                        item: MinecraftItemTypes.Diamond,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: Helper.getRandomInt(3, 7)
                    });

                    break;
                case MinecraftBlockTypes.EmeraldOre:
                case MinecraftBlockTypes.DeepslateEmeraldOre:
                    res.push({
                        item: MinecraftItemTypes.Emerald,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: Helper.getRandomInt(3, 7)
                    });

                    break;
                case MinecraftBlockTypes.IronOre:
                case MinecraftBlockTypes.DeepslateIronOre:
                    res.push({
                        item: MinecraftItemTypes.RawIron,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: 0
                    });

                    break;
                case MinecraftBlockTypes.GoldOre:
                case MinecraftBlockTypes.DeepslateGoldOre:
                    res.push({
                        item: MinecraftItemTypes.RawGold,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: 0
                    });

                    break;
                case MinecraftBlockTypes.LapisOre:
                case MinecraftBlockTypes.DeepslateLapisOre:
                    res.push({
                        item: MinecraftItemTypes.LapisLazuli,
                        amount: Helper.calculateFortuneAmount(Helper.getRandomInt(4, 9), fortune),
                        xp: Helper.getRandomInt(2, 5)
                    });

                    break;
                case MinecraftBlockTypes.QuartzOre:
                    res.push({
                        item: MinecraftItemTypes.Quartz,
                        amount: Helper.calculateFortuneAmount(1, fortune),
                        xp: Helper.getRandomInt(2, 5)
                    });

                    break;
                case MinecraftBlockTypes.RedstoneOre:
                case MinecraftBlockTypes.LitRedstoneOre:
                case MinecraftBlockTypes.DeepslateRedstoneOre:
                case MinecraftBlockTypes.LitDeepslateRedstoneOre:
                    res.push({
                        item: MinecraftItemTypes.Redstone,
                        amount: Helper.calculateFortuneAmount(Helper.getRandomInt(4, 5), fortune),
                        xp: Helper.getRandomInt(1, 5)
                    });

                    break;
                case MinecraftBlockTypes.NetherGoldOre:
                    res.push({
                        item: MinecraftItemTypes.GoldNugget,
                        amount: Helper.calculateFortuneAmount(Helper.getRandomInt(2, 6), fortune),
                        xp: Helper.getRandomInt(0, 1)
                    });

                    break;
                case MinecraftBlockTypes.JungleLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 4.17 : fortune === 2 ? 3.125 : fortune === 1 ? 2.78 : 2.5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.JungleSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.OakLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.OakSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 0.833 : fortune === 2 ? 0.625 : fortune === 1 ? 0.556 : 0.5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Apple,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.SpruceLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.SpruceSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.BirchLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.BirchSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.AcaciaLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.AcaciaSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.DarkOakLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.DarkOakSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 0.833 : fortune === 2 ? 0.625 : fortune === 1 ? 0.556 : 0.5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Apple,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.MangroveLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.MangrovePropagule,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.CherryLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.CherrySapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.PaleOakLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.PaleOakSapling,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.AzaleaLeaves:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Azalea,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.AzaleaLeavesFlowered:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 10 : fortune === 2 ? 8.33 : fortune === 1 ? 6.25 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.FloweringAzalea,
                            amount: 1,
                            xp: 0
                        });
                    }

                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 3.33 : fortune === 2 ? 2.5 : fortune === 1 ? 2.22 : 2, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Stick,
                            amount: 1,
                            xp: 0
                        });
                    }

                    break;
                case MinecraftBlockTypes.Stone:
                    res.push({
                        item: MinecraftItemTypes.Cobblestone,
                        amount: 1,
                        xp: 0
                    });

                    break;
                case MinecraftBlockTypes.Deepslate:
                    res.push({
                        item: MinecraftItemTypes.CobbledDeepslate,
                        amount: 1,
                        xp: 0
                    });

                    break;
                case MinecraftBlockTypes.Gravel:
                    if (Helper.getValueByChance(0, [{ percent: fortune === 3 ? 100 : fortune === 2 ? 25 : fortune === 1 ? 14.2857 : 5, value: 1 }]) >= 1) {
                        res.push({
                            item: MinecraftItemTypes.Flint,
                            amount: 1,
                            xp: 0
                        });
                    } else {
                        res.push({ item: type, amount: 1, xp: 0 });
                    }

                    break;
                case MinecraftBlockTypes.GrassBlock:
                case MinecraftBlockTypes.Podzol:
                case MinecraftBlockTypes.Mycelium:
                    res.push({ item: MinecraftItemTypes.Dirt, amount: 1, xp: 0 });
                    break;
                case MinecraftBlockTypes.Clay:
                    res.push({ item: MinecraftItemTypes.ClayBall, amount: 4, xp: 0 });
                    break;
                case MinecraftBlockTypes.Snow:
                    res.push({ item: MinecraftItemTypes.Snowball, amount: 4, xp: 0 });
                    break;
                default:
                    res.push({ item: type, amount: 1, xp: 0 });
            }
        }

        return res;
    }
}
