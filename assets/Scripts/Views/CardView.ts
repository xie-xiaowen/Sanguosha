import { _decorator, Component, Label, Color, Node, Vec3, EventTouch, Sprite, tween } from 'cc';
import { CardModel } from '../Models/CardModel';
import { CardSuit, CardRank } from '../Config/GameEnums';
const { ccclass, property } = _decorator;

@ccclass('CardView')
export class CardView extends Component {
    @property(Label)
    rankLabel: Label = null!;

    @property(Label)
    suitLabel: Label = null!;

    @property(Label)
    nameLabel: Label = null!;

    @property(Sprite)
    cardBackground: Sprite = null!;  // 卡牌背景（用于高亮效果）

    private model: CardModel = null!;

    private isSelected: boolean = false;
    private originalY: number = 0;
    private selectedY: number = 30; // 弹起的高度

    /** 计分演出时是否已激活 */
    private isActivated: boolean = false;
    /** 原始背景颜色 */
    private originalBgColor: Color = null!;

    // 定义一个回调函数，当被点击时通知 Controller
    private clickCallback: (card: CardView) => void = null!;

    // 根据传入的 Model 初始化 UI
    public init(cardModel: CardModel, callback: (card: CardView) => void) {
        this.model = cardModel;
        this.clickCallback = callback;
        this.updateUI();

        // 绑定点击事件
        this.node.on(Node.EventType.TOUCH_END, this.onClicked, this);

        // 保存原始背景颜色（如果有背景组件）
        if (this.cardBackground) {
            this.originalBgColor = this.cardBackground.color.clone();
        }
    }

    private onClicked() {
        if (this.clickCallback) {
            this.clickCallback(this);
        }
    }

    // 切换选中状态的视觉表现
    public toggleSelect() {
        this.isSelected = !this.isSelected;
        const pos = this.node.position;
        if (this.isSelected) {
            this.node.setPosition(pos.x, this.selectedY);
        } else {
            this.node.setPosition(pos.x, 0);
        }
    }

    public getIsSelected(): boolean { return this.isSelected; }
    public getModel(): CardModel { return this.model; }

    private updateUI() {
        // 1. 设置点数文本
        this.rankLabel.string = this.getRankString(this.model.rank);
        
        // 2. 设置花色文本
        this.suitLabel.string = this.getSuitString(this.model.suit);

        // 之前的花色和点数逻辑不变...
        this.nameLabel.string = this.model.cardName;

        // 3. 设置颜色 (红桃/方块为红色，黑桃/梅花为黑色)
        const isRed = (this.model.suit === CardSuit.Heart || this.model.suit === CardSuit.Diamond);
        const color = isRed ? new Color(255, 0, 0, 255) : new Color(0, 0, 0, 255);
        this.rankLabel.color = color;
        this.suitLabel.color = color;

    }

    // 辅助函数：将枚举转为文字
    private getRankString(rank: CardRank): string {
        if (rank <= 10) return rank.toString();
        switch (rank) {
            case CardRank.Jack: return 'J';
            case CardRank.Queen: return 'Q';
            case CardRank.King: return 'K';
            case CardRank.Ace: return 'A';
            default: return '';
        }
    }

    private getSuitString(suit: CardSuit): string {
        switch (suit) {
            case CardSuit.Spade: return '♠';
            case CardSuit.Heart: return '♥';
            case CardSuit.Club: return '♣';
            case CardSuit.Diamond: return '♦';
            default: return '';
        }
    }

    // ==================== 计分演出动画 ====================

    /**
     * 激活卡牌计分演出动画
     * 播放高亮、弹跳等强调效果
     * @param onComplete 动画完成回调
     */
    public playActivateAnimation(onComplete: () => void = null!) {
        if (this.isActivated) {
            if (onComplete) onComplete();
            return;
        }
        this.isActivated = true;

        // 1. 缩放弹跳动画
        const originalScale = this.node.scale.clone();
        tween(this.node)
            // 放大
            .to(0.15, { scale: new Vec3(1.2, 1.2, 1) }, { easing: 'backOut' })
            // 向上弹跳
            .by(0.1, { position: new Vec3(0, 20, 0) }, { easing: 'sineOut' })
            // 回到原位
            .by(0.1, { position: new Vec3(0, -20, 0) }, { easing: 'sineIn' })
            // 恢复原始大小
            .to(0.1, { scale: originalScale }, { easing: 'quartOut' })
            .call(() => {
                if (onComplete) onComplete();
            })
            .start();

        // 2. 背景高亮闪烁（金色光晕效果）
        if (this.cardBackground) {
            // 保存原始颜色
            const originalColor = this.cardBackground.color.clone();

            // 金色高亮
            const highlightColor = new Color(255, 215, 0, 255);

            // 闪烁动画：原始 -> 高亮 -> 原始
            tween(this.cardBackground)
                .to(0.1, { color: highlightColor })
                .to(0.3, { color: originalColor })
                .start();
        }
    }

    /**
     * 重置卡牌激活状态
     * 用于下次计分演出
     */
    public resetActivated() {
        this.isActivated = false;
    }

    /**
     * 获取卡牌的点数值
     */
    public getPointValue(): number {
        return this.model ? this.model.rank : 0;
    }
}