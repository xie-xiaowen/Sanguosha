import { _decorator, Component, Node } from 'cc';
import { CardEffect } from "../Config/GameEnums";
import { CardModel } from "../Models/CardModel";
import { PlayerData } from "./PlayerData";
const { ccclass, property } = _decorator;

// @ccclass('BossManager')
export class BossManager {
    public static getBossDebuffDescription(): string {
        if (!PlayerData.instance.isBossStage) return "无";
        
        switch (PlayerData.instance.currentLevel) {
            case 1: return "【董卓】残暴：所有‘杀’的基础点数归零";
            case 2: return "【吕布】无双：无法打出‘对子’";
            default: return "【未知】神秘力量：点数计算减半";
        }
    }

    // 在计分前修正卡牌数据
    public static applyDebuff(cards: CardModel[]): void {
        if (!PlayerData.instance.isBossStage) return;

        const pd = PlayerData.instance;
        // 每次判定前先充值所有卡牌系数为 1
        cards.forEach(c => c.tempScoreMod = 1);

        if (!pd.isBossStage) return;

        const level = PlayerData.instance.currentLevel;
        if (level === 1) {
            // 董卓：杀的点数归零
            cards.forEach(c => {
                if (c.effect === CardEffect.Sha) {
                    c.tempScoreMod = 0; // 杀无分
                    // 动态修改逻辑，这里我们可以给 model 增加一个 tempBonus 属性
                    console.log("董卓 Debuff 生效：杀无分！");
                }
            });
        }
    }
}

