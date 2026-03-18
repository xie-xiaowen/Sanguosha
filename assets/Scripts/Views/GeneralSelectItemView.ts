import { _decorator, Component, Label, Sprite, Color, Button, SpriteFrame, Texture2D, resources, EventHandler, Node, UIOpacity } from 'cc';
import { GeneralData, GeneralFaction, FACTION_COLORS } from '../Config/GeneralConfig';
const { ccclass, property } = _decorator;

@ccclass('GeneralSelectItemView')
export class GeneralSelectItemView extends Component {
    @property(Label) nameLabel: Label = null!;
    @property(Label) factionLabel: Label = null!;
    @property(Label) rarityLabel: Label = null!;
    @property(Label) descLabel: Label = null!;
    @property(Label) abilityLabel: Label = null!;  // 技能描述标签
    @property(Sprite) portraitSprite: Sprite = null!;
    @property(Sprite) backgroundSprite: Sprite = null!;
    @property(Sprite) lockIcon: Sprite = null!;
    @property(Node) maskNode: Node = null!;  // 蒙版节点

    private _data: GeneralData = null!;
    private _isUnlocked: boolean = false;
    private _isSelected: boolean = false;

    // 原始背景色（从预制体读取）
    private _originalBgColor: Color = new Color(255, 255, 255, 255);

    // 选中/未选中的颜色
    private readonly SELECTED_COLOR = new Color(255, 215, 0, 255);   // 金色

    /**
     * 初始化显示武将信息
     */
    public init(data: GeneralData, isUnlocked: boolean) {
        this._data = data;
        this._isUnlocked = isUnlocked;

        // 保存原始背景色（从预制体读取）
        if (this.backgroundSprite) {
            this._originalBgColor = this.backgroundSprite.color.clone();
        }

        // 武将名称
        this.nameLabel.string = data.name;

        // 阵营
        this.factionLabel.string = data.faction;
        const factionColor = Color.fromHEX(new Color(), FACTION_COLORS[data.faction] || "#FFFFFF");
        this.factionLabel.color = factionColor;

        // 稀有度
        this.rarityLabel.string = data.rarity;

        // 简介
        this.descLabel.string = data.description;

        // 技能描述
        if (this.abilityLabel) {
            this.abilityLabel.string = data.abilityDesc;
        }

        // 未解锁状态
        this.updateLockState();

        // 选中状态（不修改背景色，保持预制体原始颜色）
        // this.updateSelectState(false);  // 这行会覆盖背景色，删除

        // 加载立绘
        this.loadPortrait(data.imagePath);
    }

    /**
     * 更新锁定状态
     */
    private updateLockState() {
        // 锁图标显示/隐藏
        if (this.lockIcon) {
            this.lockIcon.node.active = !this._isUnlocked;
        }

        // 蒙版显示/隐藏（未解锁时显示蒙版）
        if (this.maskNode) {
            this.maskNode.active = !this._isUnlocked;
            console.log(`[GeneralSelectItem] ${this._data?.name}: isUnlocked=${this._isUnlocked}, maskNode.active=${this.maskNode.active}`);
        } else {
            console.warn(`[GeneralSelectItem] ${this._data?.name}: maskNode is null! 请在预制体中绑定遮罩节点`);
        }

        // 未解锁时，名称显示为"???"，技能描述隐藏
        if (!this._isUnlocked) {
            this.abilityLabel.string = "???";
            this.descLabel.string = "未解锁";
        }

        // 设置点击组件
        const button = this.node.getComponent(Button);
        if (button) {
            button.enabled = this._isUnlocked;
        }
    }

    /**
     * 更新选中状态
     */
    public updateSelectState(isSelected: boolean) {
        this._isSelected = isSelected;

        if (this.backgroundSprite) {
            // 选中时用金色，未选中时用原始背景色
            this.backgroundSprite.color = isSelected ? this.SELECTED_COLOR : this._originalBgColor;
        }
    }

    /**
     * 加载立绘图片
     */
    private loadPortrait(imagePath: string) {
        if (!imagePath || !this._isUnlocked) return;

        resources.load(imagePath, Texture2D, (err, texture) => {
            if (err) {
                console.warn(`无法加载立绘: ${imagePath}`, err);
                return;
            }
            const spriteFrame = new SpriteFrame();
            spriteFrame.texture = texture;
            this.portraitSprite.spriteFrame = spriteFrame;
        });
    }

    /**
     * 获取当前武将数据
     */
    public getData(): GeneralData {
        return this._data;
    }

    /**
     * 是否已解锁
     */
    public isUnlocked(): boolean {
        return this._isUnlocked;
    }

    /**
     * 获取武将ID
     */
    public getGeneralId(): string {
        return this._data?.id || "";
    }
}
