// 花色枚举
export enum CardSuit {
    Spade = 0,   // 黑桃
    Heart = 1,   // 红桃
    Club = 2,    // 梅花
    Diamond = 3  // 方块
}

// 点数枚举 (2-10, J(11), Q(12), K(13), A(14))
export enum CardRank {
    Two = 2, Three, Four, Five, Six, Seven, Eight, Nine, Ten,
    Jack, Queen, King, Ace
}

export enum CardType {
    Basic = "基础牌",    // 杀、闪、桃
    Strategy = "锦囊牌", // 无中生有、过河拆桥
    Equip = "装备牌"     // 诸葛连弩、青龙偃月刀
}

// 具体卡牌效果（ID或枚举）
export enum CardEffect {
    None = 0,
    Sha,        // 杀
    Shan,       // 闪
    Tao,        // 桃
    Jiu,        // 酒
    
    WuZhong,    // 无中生有
    GuoHe,      // 过河拆桥
    Shunshou,   // 顺手牵羊
    Juedou,     // 决斗
    Nanman,     // 南蛮入侵
    Wanjian,    // 万箭齐发
    Huogon,     // 火攻
    Lebu,       // 乐不思蜀
    Bingliang,  // 兵粮寸断
    Shandian,   // 闪电
    Taoyao,     // 桃园结义
    Wugu,       // 五谷丰登
    Jiedao,     // 借刀杀人
    Wuxie,      // 无懈可击
    Tieshou     // 铁索连环
}

// 牌型枚举
export enum HandType {
    None = "无",
    HighCard = "单兵作战",        // 1张基础牌（杀/闪/酒）
    SingleStrategy = "锦囊",        // 1张锦囊牌
    // 三国杀特色牌型
    GongShouJianBei = "攻守兼备",    // 1杀 + 1闪
    LianHuanShuangSha = "连环双杀",   // 2 杀
    ZhongDunGuShou = "重盾固守",     // 2 闪
    YunChouWeiWo = "运筹帷幄",       // 1杀+1闪+1锦
    ShuangLongChuHai = "双龙出海",    // 2 同名锦囊
    WanJianQiFa = "万箭齐发",        // 3 杀
    BuDongRuShan = "不动如山",       // 3 闪
    JinMiaoMaoJi = "锦囊妙计",       // 3 任意锦囊
    YiQiDangQian = "一骑当千",       // 杀+闪+酒
    JiuChiRouLin = "酒池肉林",        // 3 酒
}

// 牌型基础配置
export interface HandConfig {
    name: string;
    chips: number;
    mult: number;
}

export const HAND_CONFIG: Record<HandType, HandConfig> = {
    [HandType.HighCard]: { name: "单兵作战", chips: 10, mult: 2 },
    [HandType.SingleStrategy]: { name: "锦囊", chips: 15, mult: 2 },
    [HandType.GongShouJianBei]: { name: "攻守兼备", chips: 60, mult: 4 },
    [HandType.LianHuanShuangSha]: { name: "连环双杀", chips: 100, mult: 3 },
    [HandType.ZhongDunGuShou]: { name: "重盾固守", chips: 40, mult: 8 },
    [HandType.YunChouWeiWo]: { name: "运筹帷幄", chips: 120, mult: 6 },
    [HandType.ShuangLongChuHai]: { name: "双龙出海", chips: 150, mult: 4 },
    [HandType.WanJianQiFa]: { name: "万箭齐发", chips: 400, mult: 8 },
    [HandType.BuDongRuShan]: { name: "不动如山", chips: 150, mult: 25 },
    [HandType.JinMiaoMaoJi]: { name: "锦囊妙计", chips: 250, mult: 6 },
    [HandType.YiQiDangQian]: { name: "一骑当千", chips: 600, mult: 20 },
    [HandType.JiuChiRouLin]: { name: "酒池肉林", chips: 2000, mult: 50 },
    [HandType.None]: { name: "无效", chips: 0, mult: 0 },
};
