import { CardSuit, CardRank, CardType, CardEffect } from "./GameEnums";

/**
 * 卡牌配置数据
 */
export interface CardConfigData {
    name: string;              // 卡牌名称
    effect: CardEffect;        // 卡牌效果
    type: CardType;            // 卡牌类型
    count: number;             // 数量
    ranks?: CardRank[];        // 允许的点数（可选，不填表示任意）
    isAttack: boolean;         // 是否有攻击效果
    description: string;       // 效果描述
}

/**
 * 卡牌配置表
 */
export const CARD_CONFIG: CardConfigData[] = [
    // ===== 基础牌 =====
    {
        name: "杀",
        effect: CardEffect.Sha,
        type: CardType.Basic,
        count: 12,
        isAttack: true,
        description: "增加积分"
    },
    {
        name: "闪",
        effect: CardEffect.Shan,
        type: CardType.Basic,
        count: 12,
        ranks: [CardRank.Two, CardRank.Three, CardRank.Four],  // 2,3,4
        isAttack: true,
        description: "增加倍率"
    },
    {
        name: "桃",
        effect: CardEffect.Tao,
        type: CardType.Strategy,
        count: 4,
        isAttack: true,
        description: "毒：随机减少目标分数"
    },
    {
        name: "酒",
        effect: CardEffect.Jiu,
        type: CardType.Basic,
        count: 4,
        isAttack: true,
        description: "随机加成0.1~0.5倍"
    },

    // ===== 锦囊牌 - 顺手牵羊 =====
    {
        name: "顺手牵羊",
        effect: CardEffect.Shunshou,
        type: CardType.Strategy,
        count: 2,
        isAttack: false,
        description: "从弃牌堆摸一张牌，没有弃牌则无效"
    },

    // ===== 锦囊牌 - 入侵类 =====
    {
        name: "南蛮入侵",
        effect: CardEffect.Nanman,
        type: CardType.Strategy,
        count: 2,
        isAttack: false,
        description: "打出后，增加积分，同时额外获得一张杀"
    },
    {
        name: "万箭齐发",
        effect: CardEffect.Wanjian,
        type: CardType.Strategy,
        count: 2,
        isAttack: false,
        description: "打出后，增加倍率，同时额外获得一张闪"
    },
    {
        name: "火攻",
        effect: CardEffect.Huogon,
        type: CardType.Strategy,
        count: 2,
        isAttack: false,
        description: "该卡牌被弃掉时，对目标造成伤害"
    },

    // ===== 锦囊牌 - 判定类 =====
    {
        name: "乐不思蜀",
        effect: CardEffect.Lebu,
        type: CardType.Strategy,
        count: 2,
        isAttack: false,
        description: "随机生成判定牌，红桃6/8则此次出牌不扣次数"
    },
    {
        name: "兵粮寸断",
        effect: CardEffect.Bingliang,
        type: CardType.Strategy,
        count: 2,
        ranks: [CardRank.Jack],  // J
        isAttack: false,
        description: "方片：下轮多抽1张；梅花：扣掉一次出牌次数"
    },
    {
        name: "闪电",
        effect: CardEffect.Shandian,
        type: CardType.Strategy,
        count: 1,
        ranks: [CardRank.Jack],  // J
        isAttack: false,
        description: "红桃：目标分数随机扣减；黑桃：减少一次弃牌次数"
    },

    // ===== 锦囊牌 - 获取类 =====
    {
        name: "无中生有",
        effect: CardEffect.WuZhong,
        type: CardType.Strategy,
        count: 2,
        ranks: [CardRank.Queen],  // Q
        isAttack: false,
        description: "打出后，摸两张牌"
    },
    {
        name: "桃园结义",
        effect: CardEffect.Taoyao,
        type: CardType.Strategy,
        count: 2,
        ranks: [CardRank.Queen],  // Q
        isAttack: false,
        description: "单独出无效，牌组中存在时其他卡牌基础分数+10"
    },

    // ===== 锦囊牌 - 选择类 =====
    {
        name: "五谷丰登",
        effect: CardEffect.Wugu,
        type: CardType.Strategy,
        count: 2,
        ranks: [CardRank.King],  // K
        isAttack: false,
        description: "使用后出现3张牌，可选一张"
    },
    {
        name: "无懈可击",
        effect: CardEffect.Wuxie,
        type: CardType.Strategy,
        count: 1,
        ranks: [CardRank.King],  // K
        isAttack: false,
        description: "抵消本次出牌的Boss技能"
    },
];

/**
 * 获取指定效果的卡牌配置
 */
export function getCardConfigByEffect(effect: CardEffect): CardConfigData | undefined {
    return CARD_CONFIG.find(config => config.effect === effect);
}

/**
 * 获取指定名称的卡牌配置
 */
export function getCardConfigByName(name: string): CardConfigData | undefined {
    return CARD_CONFIG.find(config => config.name === name);
}
