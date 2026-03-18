import { _decorator, Component, Label, Color, Node, Vec3, EventTouch } from 'cc';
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

    private model: CardModel = null!;

    private isSelected: boolean = false;
    private originalY: number = 0;
    private selectedY: number = 30; // 弹起的高度

    // 定义一个回调函数，当被点击时通知 Controller
    private clickCallback: (card: CardView) => void = null!;

    // 根据传入的 Model 初始化 UI
    public init(cardModel: CardModel, callback: (card: CardView) => void) {
        this.model = cardModel;
        this.clickCallback = callback;
        this.updateUI();
        
        // 绑定点击事件
        this.node.on(Node.EventType.TOUCH_END, this.onClicked, this);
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
    
}