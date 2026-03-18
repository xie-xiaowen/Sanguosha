import { HandType } from "./GameEnums";

/** 道具类型：天时（永久加成）、锦囊（消耗品） */
export enum ItemType {
    Planet = "天时",    // 类似星球牌：永久提升牌型等级
    Tarot = "锦囊",     // 类似塔罗牌：一次性效果
}

/** 道具基础数据结构 */
export interface ItemData {
    id: string;
    name: string;
    type: ItemType;
    description: string;
    price: number;
    effectValue: number; // 效果数值（比如加多少分）
    targetHand: HandType;  // 针对的牌型枚举值 (对应 HandType)
}

/** 道具列表（天时卡/星球牌） */
export const ITEM_LIST: ItemData[] = [
    { 
        id: "star_gongshou", 
        name: "将星·攻守", 
        type: ItemType.Planet, 
        description: "'攻守兼备'底分+10, 倍率+1", 
        price: 3, 
        effectValue: 10, 
        targetHand: HandType.GongShouJianBei
    },
    { 
        id: "star_wanjian", 
        name: "将星·万箭", 
        type: ItemType.Planet, 
        description: "'万箭齐发'倍率+4", 
        price: 5, 
        effectValue: 40, 
        targetHand: HandType.WanJianQiFa 
    },
];

/** 卡包类型 */
export enum PackType {
    GeneralPack = "英雄包", // 抽帝王/武将加成
    StrategyPack = "锦囊包", // 抽天时/地利道具
}

/** 卡包数据结构 */
export interface PackData {
    id: string;
    name: string;
    type: PackType;
    price: number;
    cardsCount: number; // 包里展示几张供选择
    chooseCount: number; // 玩家能选几张
}

/** 卡包列表 */
export const PACK_LIST: PackData[] = [
    { id: "p_gen_1", name: "帝王小包", type: PackType.GeneralPack, price: 4, cardsCount: 3, chooseCount: 1 },
    { id: "p_str_2", name: "锦囊大包", type: PackType.StrategyPack, price: 8, cardsCount: 5, chooseCount: 2 },
];
