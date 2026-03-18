import { RescueCardData } from "../Config/RescueCardConfig";
import { HandType } from "../Config/GameEnums";
import { GeneralData } from "../Config/GeneralConfig";


/**
 * 玩家数据
 */
export class PlayerData {
    private static _instance: PlayerData;
    public static get instance() {
        if (!this._instance) this._instance = new PlayerData();
        return this._instance;
    }

    public gold: number = 20;
    public ownedRescueCards: RescueCardData[] = []; // 最多放5张，类似小丑牌

    public currentLevel: number = 1; // 1 ~ 9 层
    public currentStage: number = 1; // 每层有3个阶段，1 ~ 3

    // 记录每种牌型的额外加成：{ 牌型枚举: { chips: 额外分, mult: 额外倍率 } }
    public handLevels: Record<string, { chips: number, mult: number }> = {};

    // 已解锁的武将ID列表
    public unlockedGenerals: string[] = [];

    // 默认解锁的武将ID
    private readonly DEFAULT_GENERAL_ID = "liubei";


    public init(generalData: GeneralData) {
        this.gold = generalData.baseGold; // 初始金币
        this.currentLevel = 1; // 默认进入第一层
        this.currentStage = 1; // 默认进入第一关
        this.handLevels = {}; // 初始化牌型加成
        this.ownedRescueCards = []; // 清空救援卡
    }

    /**
     * 初始化玩家数据（游戏开始时调用）
     * 加载存档或创建新数据
     */
    public loadOrInit() {
        this.loadFromStorage();
        
        // 如果没有已解锁的武将，初始化默认武将
        if (this.unlockedGenerals.length === 0) {
            this.unlockedGenerals.push(this.DEFAULT_GENERAL_ID);
            this.saveToStorage();
        }
    }

    /**
     * 检查武将是否已解锁
     */
    public isGeneralUnlocked(generalId: string): boolean {
        return this.unlockedGenerals.includes(generalId);
    }

    /**
     * 解锁新武将
     */
    public unlockGeneral(generalId: string): boolean {
        if (this.isGeneralUnlocked(generalId)) {
            return false; // 已经解锁过了
        }
        this.unlockedGenerals.push(generalId);
        this.saveToStorage();
        console.log(`[PlayerData] 解锁新武将: ${generalId}`);
        return true;
    }

    /**
     * 获取已解锁的武将ID列表
     */
    public getUnlockedGenerals(): string[] {
        return [...this.unlockedGenerals];
    }

    /**
     * 保存到本地存储
     */
    public saveToStorage() {
        const data = {
            gold: this.gold,
            unlockedGenerals: this.unlockedGenerals,
            handLevels: this.handLevels,
        };
        localStorage.setItem('sanguosha_player_data', JSON.stringify(data));
    }

    /**
     * 从本地存储加载
     */
    public loadFromStorage() {
        const saved = localStorage.getItem('sanguosha_player_data');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.gold = data.gold || 20;
                this.unlockedGenerals = data.unlockedGenerals || [];
                this.handLevels = data.handLevels || {};
            } catch (e) {
                console.warn('[PlayerData] 存档加载失败', e);
            }
        }
    }

    /**
     * 重置存档（用于测试）
     */
    public resetData() {
        this.unlockedGenerals = [this.DEFAULT_GENERAL_ID];
        this.gold = 20;
        this.handLevels = {};
        this.saveToStorage();
    }

    /**
     * 添加救援卡牌到玩家的卡牌列表
     *
     * @param card 要添加的救援卡牌数据
     * @returns 添加成功返回true，卡牌列表已满返回false
     */
    public addCard(card: RescueCardData) {
        if (this.ownedRescueCards.length < 5) {
            this.ownedRescueCards.push(card);
            return true;
        }
        return false;
    }

    public isBossStage(): boolean {
        return this.currentStage === 3;
    }

    // 每一关的目标分数，根据关卡递增
    public getTargetScore(): number {
        // 基础分 100，每关增加 50，如果是 Boss 关再翻倍
        let base = 100 + (this.currentLevel - 1) * 200 + (this.currentStage - 1) * 50;
        return this.isBossStage ? base * 1.5 : base;
    }

    public initHandLevels() {
        // 初始化所有牌型的额外加成为 0
        for (let i = 0; i <= 10; i++) { // 假设 HandType 最多到10
            this.handLevels[i] = { chips: 0, mult: 0 };
        }
    }

    // 升级牌型方法
    public upgradeHand(handType: HandType, addChips: number, addMult: number) {
        // 【关键修复】如果字典里还没存过这个牌型，就给它塞一个初始值
        if (!this.handLevels[handType]) {
            this.handLevels[handType] = { chips: 0, mult: 0 };
        }

        // 现在可以安全地做加法了
        this.handLevels[handType].chips += addChips;
        this.handLevels[handType].mult += addMult;
        
        console.log(`[PlayerData] ${handType} 升级成功: 额外底分+${this.handLevels[handType].chips} / 额外倍率+${this.handLevels[handType].mult}`);
    }

}