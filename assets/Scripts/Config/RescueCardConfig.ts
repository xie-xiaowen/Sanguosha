/**
 * 救援牌配置文件（帝王卡）
 */
export enum RescueCardId {
    QinShiHuang = "秦始皇", // 效果：所有“对子”倍率 +4
    HanWuDi = "汉武帝",   // 效果：每出一张“杀”，额外获得 2 金币
    TangTaiZong = "唐太宗" // 效果：手牌上限 +1
}

export interface RescueCardData {
    id: RescueCardId;
    name: string;
    description: string;
    price: number;
    iconPath: string;
}

export const RESCUE_CARDS: Record<RescueCardId, RescueCardData> = {
    // ... 更多帝王
    [RescueCardId.QinShiHuang]: {
        id: RescueCardId.QinShiHuang,
        name: "秦始皇",
        description: "横扫六合：‘对子’倍率 +4",
        price: 15,
        iconPath: "textures/cards/qin"
    },
    [RescueCardId.HanWuDi]: {
        id: RescueCardId.HanWuDi,
        name: "汉武帝",
        description: "穷兵黩武：每出一张“杀”，额外获得 2 金币",
        price: 15,
        iconPath: "textures/cards/han"
    },
    [RescueCardId.TangTaiZong]: {
        id: RescueCardId.TangTaiZong,
        name: "唐太宗",
        description: "贞观之治：手牌上限 +1",
        price: 15,
        iconPath: "textures/cards/tang"
    }
};