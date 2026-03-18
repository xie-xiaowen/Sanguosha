import { GeneralData, GENERAL_LIST, GeneralFaction, GeneralRarity, FACTION_COLORS } from "../Config/GeneralConfig";

/**
 * 武将系统
 */
export class GeneralManager {
    private static _instance: GeneralManager;
    public static get instance() {
        if (!this._instance) this._instance = new GeneralManager();
        return this._instance;
    }

    public currentGeneral: GeneralData = GENERAL_LIST[0]; // 默认第一个武将

    /**
     * 根据武将ID选择武将
     */
    public selectGeneralById(id: string) {
        const general = GENERAL_LIST.find(g => g.id === id);
        if (general) {
            this.currentGeneral = general;
        }
    }

    /**
     * 获取所有武将列表
     */
    public getAllGenerals(): GeneralData[] {
        return GENERAL_LIST;
    }

    /**
     * 根据阵营筛选武将
     */
    public getGeneralsByFaction(faction: GeneralFaction): GeneralData[] {
        return GENERAL_LIST.filter(g => g.faction === faction);
    }

    /**
     * 根据稀有度筛选武将
     */
    public getGeneralsByRarity(rarity: GeneralRarity): GeneralData[] {
        return GENERAL_LIST.filter(g => g.rarity === rarity);
    }
}