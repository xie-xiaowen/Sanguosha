// import { CardSuit, CardRank } from "../Config/GameEnums";

// export class CardModel {
//     public suit: CardSuit;
//     public rank: CardRank;
//     public id: string; // 唯一标识符

//     constructor(suit: CardSuit, rank: CardRank) {
//         this.suit = suit;
//         this.rank = rank;
//         // 简单的 ID 生成方式，例如 "Spade_14" 代表黑桃A
//         this.id = `${CardSuit[suit]}_${rank}`; 
//     }

//     // 获取这张牌的基础筹码（点数），类似小丑牌的基础设定
//     // V0阶段：2-10是本身点数，J/Q/K是10点，A是11点
//     public getBaseChips(): number {
//         if (this.rank >= CardRank.Jack && this.rank <= CardRank.King) {
//             return 10;
//         } else if (this.rank === CardRank.Ace) {
//             return 11;
//         }
//         return this.rank;
//     }
// }

import { CardSuit, CardRank, CardType, CardEffect } from "../Config/GameEnums";

export class CardModel {
    public suit: CardSuit;
    public rank: CardRank;
    public type: CardType;
    public effect: CardEffect;
    public cardName: string; // 显示的名字，如“杀”
    public tempScoreMod: number = 1; // 临时分数修改器，默认为1，用于锦囊牌等特殊效果调整分数

    constructor(suit: CardSuit, rank: CardRank, type: CardType, effect: CardEffect, name: string) {
        this.suit = suit;           // 设置花色
        this.rank = rank;           // 设置点数
        this.type = type;           // 设置牌类型
        this.effect = effect;       // 设置牌效果
        this.cardName = name;       // 设置显示名称
    }

    // 依然保留小丑牌的点数逻辑，作为基础分数
    public getBaseChips(): number {
        if (this.rank >= CardRank.Jack && this.rank <= CardRank.King) return 10;
        if (this.rank === CardRank.Ace) return 11;
        return this.rank;
    }
}