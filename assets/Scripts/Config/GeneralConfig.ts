
/**
 * 武将配置
 */

// 阵营枚举
export enum GeneralFaction {
    Wei = "魏",
    Shu = "蜀",
    Wu = "吴",
    Qun = "群"
}

// 稀有度枚举
export enum GeneralRarity {
    N = "N",     // 普通
    R = "R",     // 稀有
    SR = "SR",   // 超稀有
    SSR = "SSR"  // 史诗
}

// 阵营颜色配置（用于UI显示）
export const FACTION_COLORS: Record<GeneralFaction, string> = {
    [GeneralFaction.Wei]: "#9B59B6",    // 紫色
    [GeneralFaction.Shu]: "#E74C3C",     // 红色
    [GeneralFaction.Wu]: "#2ECC71",     // 绿色
    [GeneralFaction.Qun]: "#F39C12"     // 橙色
};

export interface GeneralData {
    id: string;
    name: string;
    description: string;
    abilityDesc: string;          // 技能文字描述
    baseGold: number;             // 初始金币（不同武将身家不同）
    baseDiscardSlots: number;     // 初始弃牌次数（刘备为4，其他为3）
    basePlaySlots: number;         // 初始出牌次数（默认4）
    specialAbility: string;       // 技能逻辑标识符
    imagePath: string;            // 立绘资源路径
    faction: GeneralFaction;     // 阵营
    rarity: GeneralRarity;       // 稀有度
    baseMultAdd: number;          // 基础倍率加成
}

export const GENERAL_LIST: GeneralData[] = [
    {
        id: "liubei",
        name: "刘备",
        description: "仁德之君",
        abilityDesc: "初始弃牌次数 +1",
        baseGold: 15,
        baseDiscardSlots: 4,
        basePlaySlots: 4,
        specialAbility: "RenDe",
        imagePath: "textures/generals/liubei",
        faction: GeneralFaction.Shu,
        rarity: GeneralRarity.SR,
        baseMultAdd: 0
    },
    {
        id: "guanyu",
        name: "关羽",
        description: "武圣",
        abilityDesc: "所有‘杀’基础底分 +5",
        baseGold: 10,
        baseDiscardSlots: 3,
        basePlaySlots: 4,
        specialAbility: "WuSheng",
        imagePath: "textures/generals/guanyu",
        faction: GeneralFaction.Shu,
        rarity: GeneralRarity.SSR,
        baseMultAdd: 0
    },
    {
        id: "caocao",
        name: "曹操",
        description: "乱世奸雄",
        abilityDesc: "战斗结算金币 +2",
        baseGold: 20,
        baseDiscardSlots: 3,
        basePlaySlots: 4,
        specialAbility: "JianXiong",
        imagePath: "textures/generals/caocao",
        faction: GeneralFaction.Wei,
        rarity: GeneralRarity.SSR,
        baseMultAdd: 0
    }
    // 以后增加武将只需要在这里加一条数据！
];