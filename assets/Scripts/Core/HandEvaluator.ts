import { CardModel } from "../Models/CardModel";
import { HandType, CardEffect, CardType, HAND_CONFIG  } from "../Config/GameEnums";
import { GeneralData } from "../Config/GeneralConfig";
import { PlayerData } from "./PlayerData";
import { RescueCardId } from "../Config/RescueCardConfig";

export interface EvaluationResult {
    type: HandType;
    totalChips: number;
    totalMult: number;
    cardsUsed: CardModel[];
}

export class HandEvaluator {
    public static evaluate(selectedCards: CardModel[], general: GeneralData): EvaluationResult {
        // 按点数排序，方便判断对子/三条
        const sorted = [...selectedCards].sort((a, b) => b.rank - a.rank);        

        let type = this.detectType(sorted);

        // 6. 默认：单牌 (取点数最高的那张作为计算基准)
        let result = this.buildResult(type, sorted, general);

        // 注入救援卡（帝王）的被动 buff
        const ownedCard = PlayerData.instance.ownedRescueCards;

        ownedCard.forEach(rescueCard => {
            // 秦始皇：攻守兼备倍率 + 4
            if (rescueCard.id === RescueCardId.QinShiHuang && result.type === HandType.GongShouJianBei) {
                result.totalMult += 4;
            }

            //TODO 其它救援卡的被动效果
        });

        return result;
    }

    private static buildResult(type: HandType, cards: CardModel[], general: GeneralData): EvaluationResult {    // 这里体现了《小丑牌》的精髓：总筹码 = 牌型底分 + 每张卡牌自带的点数
        // const config = require("../Config/GameEnums").HAND_CONFIG[type];
        const config = HAND_CONFIG[type];
        const levelBonus = PlayerData.instance.handLevels[type] || { chips: 0, mult: 0 };
        
        // 最终底分 = 配置底分 + 武将加成(如果有) + 牌型等级加成
        let baseChips = config.chips + levelBonus.chips;
        // 最终倍率 = 配置倍率 + 武将加成 + 牌型等级倍率加成
        let baseMult = config.mult + general.baseMultAdd + levelBonus.mult;; // 武将技能加成
        
        // 技能钩子：在计算每张牌的点数时，可以根据武将技能进行调整 
        cards.forEach(c => {
            // 原有点数 * 系数 (董卓会让杀的系数变成0，结果就是0分)
            let cardPoint = c.getBaseChips() * c.tempScoreMod;

            // 技能： 武圣（关羽）
            if (general.specialAbility === "WuSheng" && c.effect === CardEffect.Sha) {
                cardPoint += 5; // 杀的点数+5
            }

            baseChips += cardPoint; // 总点数 += 点数

        });

        // 技能：仁德（刘备） - 假设仁德在凑成"攻守兼备"时额外+2倍率
        if (general.specialAbility === "RenDe" && type === HandType.GongShouJianBei) {
            baseMult += 2;
        }

        return {
            type: type,
            totalChips: baseChips,
            totalMult: baseMult,
            cardsUsed: cards
        };
    }
    
    // 提取出来的类型判定逻辑
    private static detectType(sorted: CardModel[]): HandType {
        const count = sorted.length;
        const shaCount = sorted.filter(c => c.effect === CardEffect.Sha).length;
        const shanCount = sorted.filter(c => c.effect === CardEffect.Shan).length;
        const jiuCount = sorted.filter(c => c.effect === CardEffect.Jiu).length;
        const strategyCount = sorted.filter(c => c.type === CardType.Strategy).length;
        const hasSha = shaCount >= 1;
        const hasShan = shanCount >= 1;
        
        // --- 优先级判断逻辑 (按牌数量从多到少) ---

        // ===== 3张牌的牌型 =====
        if (count === 3) {
            // 1. 酒池肉林 (3张酒)
            if (jiuCount === 3) {
                return HandType.JiuChiRouLin;
            }

            // 2. 一骑当千 (杀+闪+酒)
            if (hasSha && hasShan && jiuCount === 1) {
                return HandType.YiQiDangQian;
            }

            // 3. 不动如山 (3张闪)
            if (shanCount === 3) {
                return HandType.BuDongRuShan;
            }

            // 4. 锦囊妙计 (3张锦囊)
            if (strategyCount === 3) {
                return HandType.JinMiaoMaoJi;
            }

            // 5. 万箭齐发 (3张杀)
            if (shaCount === 3) {
                return HandType.WanJianQiFa;
            }

            // 6. 运筹帷幄 (1杀+1闪+1锦囊)
            if (hasSha && hasShan && strategyCount === 1) {
                return HandType.YunChouWeiWo;
            }
        }

        // ===== 2张牌的牌型 =====
        if (count === 2) {
            // 7. 双龙出海 (2张同名锦囊)
            if (strategyCount === 2 && sorted[0].effect === sorted[1].effect) {
                return HandType.ShuangLongChuHai;
            }

            // 8. 连环双杀 (2张杀)
            if (shaCount === 2) {
                return HandType.LianHuanShuangSha;
            }

            // 9. 重盾固守 (2张闪)
            if (shanCount === 2) {
                return HandType.ZhongDunGuShou;
            }

            // 10. 攻守兼备 (1杀 + 1闪)
            if (hasSha && hasShan) {
                return HandType.GongShouJianBei;
            }
        }

        // ===== 1张牌的牌型 =====
        if (count === 1) {
            // 单张锦囊牌
            if (sorted[0].type === CardType.Strategy) {
                return HandType.SingleStrategy;
            }
            // 单张基础牌
            if (sorted[0].type === CardType.Basic) {
                return HandType.HighCard;
            }
        }

        return HandType.HighCard; 
    }
    
}
