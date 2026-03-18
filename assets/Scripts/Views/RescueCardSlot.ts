import { _decorator, Component, Node, Vec3, Sprite, Label, tween, Tween, Graphics, Color } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 救援卡卡槽布局管理器
 * 用于显示已购买的帝王卡/救援卡
 * 类似小丑牌的Joker卡槽
 */
@ccclass('RescueCardSlot')
export class RescueCardSlot extends Component {
    @property
    public cardWidth: number = 80;  // 卡牌宽度

    @property
    public cardHeight: number = 110;  // 卡牌高度

    @property
    public slotWidth: number = 400;  // 卡槽总宽度

    @property
    public slotHeight: number = 130;  // 卡槽高度

    @property
    public spacing: number = -20;  // 卡牌间距（负值实现重叠效果）

    @property
    public animationDuration: number = 0.3;  // 动画时长

    @property
    public staggerDelay: number = 0.08;  // 每张卡的延迟间隔

    @property
    public showDebugBorder: boolean = false;  // 显示调试边框

    private _cards: Node[] = [];
    private _debugGraphics: Graphics = null;
    private _isAnimating: boolean = false;

    start() {
        if (this.showDebugBorder) {
            this.createDebugGraphics();
        }
    }

    /**
     * 创建调试边框
     */
    private createDebugGraphics() {
        const graphicsNode = new Node('DebugBorder');
        graphicsNode.setParent(this.node);
        graphicsNode.setPosition(0, 0, 0);

        this._debugGraphics = graphicsNode.addComponent(Graphics);
        this._debugGraphics.lineWidth = 2;
        this._debugGraphics.strokeColor = new Color(0, 255, 0, 255); // 绿色边框

        this.drawDebugBorder();
    }

    /**
     * 绘制调试边框
     */
    private drawDebugBorder() {
        if (!this._debugGraphics) return;

        this._debugGraphics.clear();

        const halfWidth = this.slotWidth / 2;
        const halfHeight = this.slotHeight / 2;

        this._debugGraphics.rect(-halfWidth, -halfHeight, this.slotWidth, this.slotHeight);
        this._debugGraphics.stroke();
    }

    /**
     * 添加救援卡
     * @param card 卡牌节点
     * @param withAnimation 是否播放入场动画
     * @param delay 动画延迟时间（秒），用于实现依次入场效果
     */
    public addRescueCard(card: Node, withAnimation: boolean = true, delay: number = 0): boolean {
        if (!card) return false;

        // 先计算目标位置
        const targetIndex = this._cards.length;
        const targetX = this.calculateCardX(targetIndex);

        this._cards.push(card);

        // 设置为子节点
        if (card.parent !== this.node) {
            card.setParent(this.node);
        }

        if (withAnimation) {
            // 入场动画：从右上方飞入，带有弹性效果
            // 起始位置：从右侧外进入
            card.setPosition(this.slotWidth / 2 + this.cardWidth * 0.5, this.cardHeight * 0.3, 0);
            card.setScale(0.3, 0.3, 1);

            // 先执行延迟
            tween(card)
                .delay(delay)
                .call(() => {
                    // 新卡入场动画
                    tween(card)
                        .to(this.animationDuration, {
                            position: new Vec3(targetX, 0, 0),
                            scale: new Vec3(1, 1, 1)
                        }, {
                            easing: 'backOut'
                        })
                        .start();

                    // 其他卡片重新排列（带延迟，形成依次效果）
                    this._reorderOtherCards(targetIndex, delay + this.animationDuration * 0.3);
                })
                .start();
        } else {
            card.setPosition(targetX, 0, 0);
            card.setScale(1, 1, 1);
            this.updateLayout();
        }

        return true;
    }

    /**
     * 重新排列其他卡片
     */
    private _reorderOtherCards(newCardIndex: number, startDelay: number) {
        for (let i = 0; i < this._cards.length - 1; i++) {
            const card = this._cards[i];
            if (!card) continue;

            const targetX = this.calculateCardX(i);
            const delay = startDelay + i * this.staggerDelay;

            tween(card)
                .delay(delay)
                .to(this.animationDuration, {
                    position: new Vec3(targetX, 0, 0)
                }, {
                    easing: 'quartOut'
                })
                .start();
        }
    }

    /**
     * 移除救援卡
     */
    public removeRescueCard(card: Node, withAnimation: boolean = true): void {
        if (!card || !this._cards) return;

        const index = this._cards.indexOf(card);
        if (index !== -1) {
            this._cards.splice(index, 1);

            if (withAnimation) {
                // 移除的卡飞向右侧并缩小消失
                tween(card)
                    .to(0.2, {
                        position: new Vec3(this.slotWidth / 2 + this.cardWidth, 0, 0),
                        scale: new Vec3(0.3, 0.3, 1)
                    }, {
                        easing: 'sineIn'
                    })
                    .call(() => {
                        if (card.parent) {
                            card.destroy();
                        }
                        // 其他卡重新排列
                        this._animateReorderCards();
                    })
                    .start();
            } else {
                if (card.parent) {
                    card.destroy();
                }
                this.updateLayout();
            }
        }
    }

    /**
     * 动画重新排列所有卡片
     */
    private _animateReorderCards() {
        for (let i = 0; i < this._cards.length; i++) {
            const card = this._cards[i];
            if (!card) continue;

            const targetX = this.calculateCardX(i);
            const delay = i * this.staggerDelay;

            tween(card)
                .delay(delay)
                .to(this.animationDuration, {
                    position: new Vec3(targetX, 0, 0)
                }, {
                    easing: 'quartOut'
                })
                .start();
        }
    }

    /**
     * 获取所有救援卡
     */
    public getRescueCards(): Node[] {
        return this._cards;
    }

    /**
     * 获取救援卡数量
     */
    public getCardCount(): number {
        return this._cards ? this._cards.length : 0;
    }

    /**
     * 清除所有救援卡
     */
    public clearCards() {
        this._cards.forEach(card => {
            if (card && card.parent) {
                card.destroy();
            }
        });
        this._cards = [];
    }

    /**
     * 更新布局（无动画）
     */
    public updateLayout() {
        if (!this._cards || this._cards.length === 0) return;

        for (let i = 0; i < this._cards.length; i++) {
            const card = this._cards[i];
            if (!card) continue;

            const targetX = this.calculateCardX(i);
            card.setPosition(targetX, 0, 0);
        }
    }

    /**
     * 计算卡牌的X位置
     */
    private calculateCardX(index: number): number {
        const cardCount = this._cards.length;
        
        // 计算总宽度
        const totalWidth = cardCount * this.cardWidth + (cardCount - 1) * this.spacing;
        
        // 限制总宽度不超过卡槽宽度
        const clampedWidth = Math.min(totalWidth, this.slotWidth);
        
        // 重新计算实际间距
        let actualSpacing = this.spacing;
        if (totalWidth > this.slotWidth) {
            actualSpacing = (this.slotWidth - cardCount * this.cardWidth) / (cardCount - 1);
        }

        // 居中排列
        const startX = -clampedWidth / 2 + this.cardWidth / 2;
        
        return startX + index * (this.cardWidth + actualSpacing);
    }

    /**
     * 获取布局总宽度
     */
    public getTotalWidth(): number {
        if (!this._cards || this._cards.length === 0) return 0;
        const cardCount = this._cards.length;
        const totalWidth = cardCount * this.cardWidth + (cardCount - 1) * this.spacing;
        return Math.min(totalWidth, this.slotWidth);
    }

    onDestroy() {
        this.clearCards();
    }
}
