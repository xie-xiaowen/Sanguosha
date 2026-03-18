import { CardModel } from "./CardModel";
import { CardSuit, CardRank, CardType, CardEffect } from "../Config/GameEnums";
import { CARD_CONFIG, CardConfigData } from "../Config/CardConfig";

export class DeckModel {
    private cards: CardModel[] = [];

    /**
     * 使用配置表初始化牌组
     */
    public initDeck() {
        this.cards = [];

        // 遍历配置表生成牌组
        for (const config of CARD_CONFIG) {
            this.addCardsByConfig(config);
        }

        this.shuffle();
        console.log(`[DeckModel] 牌组初始化完成，共 ${this.cards.length} 张牌`);
    }

    /**
     * 根据配置添加卡牌
     */
    private addCardsByConfig(config: CardConfigData) {
        const suits = [CardSuit.Spade, CardSuit.Heart, CardSuit.Club, CardSuit.Diamond];

        for (let i = 0; i < config.count; i++) {
            // 如果配置指定了点数，使用指定点数；否则循环使用
            let rank: CardRank;
            if (config.ranks && config.ranks.length > 0) {
                rank = config.ranks[i % config.ranks.length];
            } else {
                // 循环使用 2-A
                rank = CardRank.Two + (i % 13);
            }

            // 循环使用花色
            const suit = suits[i % suits.length];

            this.cards.push(new CardModel(suit, rank, config.type, config.effect, config.name));
        }
    }

    // 洗牌算法 (Fisher-Yates 算法)
    public shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    // 抽牌功能
    public drawCards(count: number): CardModel[] {
        const drawnCards: CardModel[] = [];
        for (let i = 0; i < count; i++) {
            if (this.cards.length > 0) {
                // 从数组末尾弹出（相当于牌堆顶端）
                drawnCards.push(this.cards.pop()!); 
            }
        }
        return drawnCards;
    }

    // 剩余牌量
    public getRemainingCount(): number {
        return this.cards.length;
    }
}