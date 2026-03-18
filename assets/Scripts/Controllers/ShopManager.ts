import { _decorator, Component, Prefab, instantiate, Node, Label, director } from 'cc';
import { RESCUE_CARDS, RescueCardData } from '../Config/RescueCardConfig';
import { PlayerData } from '../Core/PlayerData';
import { ShopItemView } from '../Views/ShopItemView';
import { ItemData, ItemType, ITEM_LIST, PACK_LIST, PackData, PackType } from '../Config/ItemConfig';

const { ccclass, property } = _decorator;

@ccclass('ShopManager')
export class ShopManager extends Component {
    @property(Prefab) shopItemPrefab: Prefab = null!; // 基础商品预制体
    
    // --- 场景节点引用 ---
    @property(Node) shelfNode: Node = null!;          // 上排：单张卡货架
    @property(Node) packShelfNode: Node = null!;      // 下排：卡包货架 (新增加)
    @property(Label) goldLabel: Label = null!;        // 金币显示

    // --- 开包界面 (Pack Opener) ---
    @property(Node) packOpenerNode: Node = null!;     // 全屏遮罩开包界面
    @property(Node) packCardContainer: Node = null!;  // 开包界面里的卡牌容器
    @property(Label) packTitleLabel: Label = null!;   // 开包界面的标题 (如: 3选1)

    private currentPack: PackData | null = null;
    private chosenCount: number = 0;

    start() {
        this.packOpenerNode.active = false; // 初始关闭开包界面
        this.refreshGoldUI();
        this.generateShopContent();
    }

    private refreshGoldUI() {
        this.goldLabel.string = `金币: ${PlayerData.instance.gold}`;
    }

    /**
     * 生成商店内容：包含单张卡和卡包
     */
    private generateShopContent() {
        if (!this.shopItemPrefab) return;

        // 1. 生成单张卡 (上排)
        this.shelfNode.removeAllChildren();
        const allCards = Object.keys(RESCUE_CARDS).map(key => RESCUE_CARDS[key]);
        const shuffledCards = allCards.sort(() => 0.5 - Math.random()).slice(0, 2); // 随机选2张
        shuffledCards.forEach(data => this.createShopItem(data, this.shelfNode, this.handlePurchase.bind(this)));

        // 2. 生成卡包 (下排)
        this.packShelfNode.removeAllChildren();
        const shuffledPacks = [...PACK_LIST].sort(() => 0.5 - Math.random()).slice(0, 2); // 随机选2个包
        shuffledPacks.forEach(data => this.createShopItem(data, this.packShelfNode, this.onBuyPack.bind(this)));
    }

    /**
     * 通用创建商品方法
     */
    private createShopItem(data: any, parent: Node, callback: Function) {
        const itemNode = instantiate(this.shopItemPrefab);
        parent.addChild(itemNode);
        const view = itemNode.getComponent(ShopItemView);
        if (view) {
            view.init(data, callback);
        }
    }

    /**
     * 处理点击购买卡包
     */
    private onBuyPack(pack: PackData, itemNode: Node) {
        if (PlayerData.instance.gold < pack.price) {
            console.log("金币不足购买卡包");
            return;
        }

        PlayerData.instance.gold -= pack.price;
        this.refreshGoldUI();
        itemNode.destroy(); // 买完包，包从货架消失

        this.openPack(pack);
    }

    /**
     * 进入“开包”展示界面
     */
    private openPack(pack: PackData) {
        this.currentPack = pack;
        this.chosenCount = 0;
        this.packOpenerNode.active = true;
        this.packTitleLabel.string = `${pack.name}: 请选择 ${pack.chooseCount} 张卡`;

        this.packCardContainer.removeAllChildren();

        // 根据包类型决定随机池
        const pool = pack.type === PackType.GeneralPack ? Object.keys(RESCUE_CARDS).map(key => RESCUE_CARDS[key]) : ITEM_LIST;
        const candidates = [...pool].sort(() => 0.5 - Math.random()).slice(0, pack.cardsCount);

        candidates.forEach(cardData => {
            // 开包里的卡不需要显示价格，我们可以直接复用 View，但逻辑不同
            this.createShopItem(cardData, this.packCardContainer, (data: any, node: Node) => {
                this.onPackCardSelected(data, node);
            });
        });
    }

    /**
     * 在开包界面选择了某张卡
     */
    private onPackCardSelected(data: any, node: Node) {
        if (this.chosenCount >= this.currentPack!.chooseCount) return;

        // 应用获得逻辑 (复用 handlePurchase 的内部逻辑，但不扣钱)
        this.applyAcquisition(data);
        
        this.chosenCount++;
        node.destroy(); // 选中的卡消失

        // 选够了就关闭开包界面
        if (this.chosenCount >= this.currentPack!.chooseCount) {
            this.scheduleOnce(() => {
                this.packOpenerNode.active = false;
                this.currentPack = null;
            }, 0.5);
        }
    }

    /**
     * 处理直接购买单张卡的逻辑
     */
    private handlePurchase(data: any, itemNode: Node) {
        if (PlayerData.instance.gold < data.price) return;

        if (this.applyAcquisition(data)) {
            PlayerData.instance.gold -= data.price;
            this.refreshGoldUI();
            itemNode.destroy();
        }
    }

    /**
     * 核心获得逻辑：判断是帝王卡还是道具
     * 返回 boolean 代表是否成功获得
     */
    private applyAcquisition(data: any): boolean {
        // 判断是否是救援卡 (帝王)
        if (data.id && data.id in RESCUE_CARDS) {
            if (PlayerData.instance.addCard(data)) {
                console.log(`获得帝王：${data.name}`);
                return true;
            } else {
                alert("卡槽已满");
                return false;
            }
        } else {
            // 道具逻辑
            this.applyItemEffect(data);
            return true;
        }
    }

    private applyItemEffect(item: ItemData) {
        if (item.type === ItemType.Planet) {
            PlayerData.instance.upgradeHand(item.targetHand, 10, 1);
        }
    }

    public onLeaveShop() {
        director.loadScene("Main");
    }
}