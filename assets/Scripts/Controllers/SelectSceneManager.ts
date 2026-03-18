import { _decorator, Component, director, Node, resources, SpriteFrame, Sprite, Label, Button, Texture2D, Prefab, instantiate } from 'cc';
import { GeneralManager } from '../Core/GeneralManager';
import { GeneralData, GENERAL_LIST } from '../Config/GeneralConfig';
import { PlayerData } from '../Core/PlayerData';
import { GeneralSelectItemView } from '../Views/GeneralSelectItemView';
const { ccclass, property } = _decorator;

@ccclass('SelectSceneManager')
export class SelectSceneManager extends Component {

    @property(Node) scrollContent: Node = null!;       // 滚动内容节点
    @property(Prefab) generalItemPrefab: Prefab = null!; // 武将卡片预制体
    @property(Node) detailPanel: Node = null!;         // 详情面板
    @property(Node) startButton: Node = null!;         // 开始按钮

    // 详情面板的组件
    @property(Label) detailNameLabel: Label = null!;
    @property(Label) detailFactionLabel: Label = null!;
    @property(Label) detailRarityLabel: Label = null!;
    @property(Label) detailDescLabel: Label = null!;
    @property(Label) detailAbilityLabel: Label = null!;
    @property(Sprite) detailPortraitSprite: Sprite = null!;

    private _generalList: GeneralData[] = [];       // 可用武将列表
    private _itemViews: GeneralSelectItemView[] = []; // 所有武将卡片视图
    private _selectedIndex: number = -1;            // 当前选中的武将索引

    // 模拟已解锁的武将ID列表（后续可以从存档读取）
    private _unlockedGenerals: string[] = [];

    onLoad() {
        // 加载玩家数据（包含已解锁的武将）
        PlayerData.instance.loadOrInit();
        this._unlockedGenerals = PlayerData.instance.getUnlockedGenerals();

        // 初始化武将列表
        this._generalList = GeneralManager.instance.getAllGenerals();

        // 隐藏详情面板和开始按钮
        if (this.detailPanel) {
            this.detailPanel.active = false;
        }
        if (this.startButton) {
            this.startButton.active = false;
            const button = this.startButton.getComponent(Button);
            if (button) {
                button.enabled = false;
            }
        }

        // 创建武将卡片
        this.createGeneralItems();

        // 绑定开始按钮事件
        this.bindButtonEvents();
    }

    /**
     * 创建武将卡片
     */
    private createGeneralItems() {
        if (!this.scrollContent || !this.generalItemPrefab) return;

        // 清空现有内容
        this.scrollContent.removeAllChildren();

        // 创建每个武将的卡片
        this._generalList.forEach((general, index) => {
            const itemNode = instantiate(this.generalItemPrefab);
            this.scrollContent.addChild(itemNode);

            // 检查是否解锁
            const isUnlocked = this._unlockedGenerals.includes(general.id);

            // 初始化视图
            const itemView = itemNode.getComponent(GeneralSelectItemView);
            if (itemView) {
                itemView.init(general, isUnlocked);
                this._itemViews.push(itemView);

                // 如果已解锁，绑定点击事件
                if (isUnlocked) {
                    itemNode.on('click', () => this.onItemClicked(index), this);
                }
            }
        });
    }

    /**
     * 绑定按钮事件
     */
    private bindButtonEvents() {
        // 开始按钮
        if (this.startButton) {
            this.startButton.on('click', this.onStartClicked, this);
        }
    }

    /**
     * 武将卡片点击
     */
    private onItemClicked(index: number) {
        // 取消之前的选中状态
        if (this._selectedIndex >= 0 && this._selectedIndex < this._itemViews.length) {
            this._itemViews[this._selectedIndex].updateSelectState(false);
        }

        // 设置新的选中状态
        this._selectedIndex = index;
        this._itemViews[index].updateSelectState(true);

        // 显示详情面板
        this.showDetailPanel(this._generalList[index]);

        // 启用开始按钮
        if (this.startButton) {
            this.startButton.active = true;
            const button = this.startButton.getComponent(Button);
            if (button) {
                button.enabled = true;
            }
        }
    }

    /**
     * 显示详情面板
     */
    private showDetailPanel(data: GeneralData) {
        if (!this.detailPanel) return;

        this.detailPanel.active = true;

        // 填充详情信息
        if (this.detailNameLabel) {
            this.detailNameLabel.string = data.name;
        }
        if (this.detailFactionLabel) {
            this.detailFactionLabel.string = data.faction;
        }
        if (this.detailRarityLabel) {
            this.detailRarityLabel.string = data.rarity;
        }
        if (this.detailDescLabel) {
            this.detailDescLabel.string = data.description;
        }
        if (this.detailAbilityLabel) {
            this.detailAbilityLabel.string = data.abilityDesc;
        }

        // 加载立绘
        this.loadDetailPortrait(data.imagePath);
    }

    /**
     * 加载详情面板的立绘
     */
    private loadDetailPortrait(imagePath: string) {
        if (!imagePath || !this.detailPortraitSprite) return;

        resources.load(imagePath, Texture2D, (err, texture) => {
            if (err) {
                console.warn(`无法加载立绘: ${imagePath}`, err);
                return;
            }
            const spriteFrame = new SpriteFrame();
            spriteFrame.texture = texture;
            this.detailPortraitSprite.spriteFrame = spriteFrame;
        });
    }

    /**
     * 开始按钮点击
     */
    private onStartClicked() {
        if (this._selectedIndex < 0) return;

        const selectedGeneral = this._generalList[this._selectedIndex];

        // 1. 设置全局选中的武将
        GeneralManager.instance.selectGeneralById(selectedGeneral.id);

        // 2. 初始化玩家初始金币等数据
        PlayerData.instance.gold = selectedGeneral.baseGold;
        PlayerData.instance.currentLevel = 1;
        PlayerData.instance.ownedRescueCards = [];

        // 3. 跳转到主游戏场景
        director.loadScene("Main");
    }
}
