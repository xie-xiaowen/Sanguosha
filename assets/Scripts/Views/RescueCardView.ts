import { _decorator, Component, Label, Sprite, SpriteFrame, resources } from 'cc';
import { RescueCardData } from '../Config/RescueCardConfig';
const { ccclass, property } = _decorator;

/**
 * 救援卡视图组件
 * 用于显示帝王卡的名称和图片
 */
@ccclass('RescueCardView')
export class RescueCardView extends Component {
    @property(Sprite)
    iconSprite: Sprite = null!;  // 图片

    @property(Label)
    nameLabel: Label = null!;    // 名称

    @property(Label)
    descLabel: Label = null!;   // 描述

    private cardData: RescueCardData = null!;

    /**
     * 初始化救援卡视图
     */
    public init(cardData: RescueCardData) {
        this.cardData = cardData;
        this.updateUI();
    }

    /**
     * 更新UI显示
     */
    private updateUI() {
        if (!this.cardData) return;

        // 设置名称
        if (this.nameLabel) {
            this.nameLabel.string = this.cardData.name;
        }

        // 设置描述
        if (this.descLabel) {
            this.descLabel.string = this.cardData.description;
        }

        // 设置图片
        if (this.iconSprite && this.cardData.iconPath) {
            // 动态加载图片资源
            this.loadIcon(this.cardData.iconPath);
        }
    }

    /**
     * 加载图标图片
     */
    private loadIcon(iconPath: string) {
        // 使用 Cocos Creator 3.x 的 resources 动态加载
        resources.load(iconPath, SpriteFrame, (err, spriteFrame) => {
            if (err) {
                console.warn(`[RescueCardView] 加载图片失败: ${iconPath}`, err);
                return;
            }
            if (this.iconSprite) {
                this.iconSprite.spriteFrame = spriteFrame;
            }
        });
    }

    /**
     * 获取卡牌数据
     */
    public getCardData(): RescueCardData {
        return this.cardData;
    }
}
