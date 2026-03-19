import { _decorator, Component, Node, Vec3, tween, Tween, Graphics, Color } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 出牌展示区布局管理器
 * 用于显示玩家打出的卡牌，自动居中排列
 */
@ccclass('PlayAreaCardLayout')
export class PlayAreaCardLayout extends Component {
    @property
    public cardWidth: number = 120;  // 卡牌宽度

    @property
    public cardHeight: number = 180;  // 卡牌高度

    @property
    public slotWidth: number = 500;  // 卡槽总宽度

    @property
    public slotHeight: number = 220;  // 卡槽高度

    @property
    public spacing: number = 40;  // 卡牌间距

    @property
    public animationDuration: number = 0.3;  // 动画时长

    @property
    public showDebugBorder: boolean = true;  // 显示调试边框

    private _cards: Node[] = [];
    private _tweens: Map<Node, Tween<Node>> = new Map();
    private _debugGraphics: Graphics = null;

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
        this._debugGraphics.strokeColor = new Color(0, 0, 255, 255); // 蓝色边框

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
     * 添加卡牌到展示区
     * @param card 卡牌节点
     * @param withAnimation 是否播放入场动画
     */
    public addCard(card: Node, withAnimation: boolean = true): boolean {
        if (!card) return false;

        // 先加入数组
        this._cards.push(card);

        // 设置为子节点
        if (card.parent !== this.node) {
            card.setParent(this.node);
        }

        // 再计算目标位置（使用更新后的数组长度）
        const targetIndex = this._cards.length - 1;
        const targetX = this.calculateCardX(targetIndex);

        if (withAnimation) {
            // 入场动画：从下方飞入
            card.setPosition(targetX, -100, 0);
            card.setScale(0.5, 0.5, 1);

            tween(card)
                .to(this.animationDuration, {
                    position: new Vec3(targetX, 0, 0),
                    scale: new Vec3(1, 1, 1)
                }, {
                    easing: 'backOut'
                })
                .call(() => this.updateLayout())
                .start();
        } else {
            card.setPosition(targetX, 0, 0);
            card.setScale(1, 1, 1);
            this.updateLayout();
        }

        return true;
    }

    /**
     * 批量添加多张卡牌
     * @param cards 卡牌节点数组
     * @param withAnimation 是否播放入场动画
     * @param staggerDelay 每张卡的延迟间隔
     */
    public addCards(cards: Node[], withAnimation: boolean = true, staggerDelay: number = 0.1): void {
        if (!cards || cards.length === 0) return;

        // 先将所有卡牌加入数组，但不设置位置
        cards.forEach(card => {
            if (card.parent !== this.node) {
                card.setParent(this.node);
            }
            this._cards.push(card);
        });

        // 统一计算所有位置并播放动画
        for (let i = 0; i < this._cards.length; i++) {
            const card = this._cards[i];
            const targetX = this.calculateCardX(i);

            if (withAnimation) {
                // 入场动画：从下方飞入
                card.setPosition(targetX, -100, 0);
                card.setScale(0.5, 0.5, 1);

                const delay = i * staggerDelay;
                tween(card)
                    .delay(delay)
                    .to(this.animationDuration, {
                        position: new Vec3(targetX, 0, 0),
                        scale: new Vec3(1, 1, 1)
                    }, {
                        easing: 'backOut'
                    })
                    .start();
            } else {
                card.setPosition(targetX, 0, 0);
                card.setScale(1, 1, 1);
            }
        }
    }

    /**
     * 移除卡牌
     */
    public removeCard(card: Node, withAnimation: boolean = true, onComplete?: () => void): void {
        if (!card || !this._cards) return;

        const index = this._cards.indexOf(card);
        if (index !== -1) {
            this._cards.splice(index, 1);

            if (withAnimation) {
                // 移除动画：向下飞出并缩小
                tween(card)
                    .to(0.2, {
                        position: new Vec3(card.position.x, -100, 0),
                        scale: new Vec3(0.5, 0.5, 1)
                    }, {
                        easing: 'sineIn'
                    })
                    .call(() => {
                        if (card.parent) {
                            card.destroy();
                        }
                        if (onComplete) onComplete();
                        // 其他卡重新排列
                        this.animateReorderCards();
                    })
                    .start();
            } else {
                if (card.parent) {
                    card.destroy();
                }
                if (onComplete) onComplete();
                this.updateLayout();
            }
        }
    }

    /**
     * 动画重新排列所有卡片
     */
    public animateReorderCards(): void {
        for (let i = 0; i < this._cards.length; i++) {
            const card = this._cards[i];
            if (!card) continue;

            const targetX = this.calculateCardX(i);

            tween(card)
                .to(this.animationDuration, {
                    position: new Vec3(targetX, 0, 0)
                }, {
                    easing: 'quartOut'
                })
                .start();
        }

        if (this.showDebugBorder) {
            this.drawDebugBorder();
        }
    }

    /**
     * 清除所有卡牌
     * @param withAnimation 是否播放动画
     * @param onComplete 完成后回调
     */
    public clearCards(withAnimation: boolean = true, onComplete?: () => void): void {
        const cardsToRemove = [...this._cards];
        this._cards = [];

        if (withAnimation) {
            let completed = 0;
            cardsToRemove.forEach((card, index) => {
                if (!card) {
                    completed++;
                    return;
                }

                tween(card)
                    .delay(index * 0.05)
                    .to(0.2, {
                        position: new Vec3(card.position.x, -100, 0),
                        scale: new Vec3(0.5, 0.5, 1)
                    }, {
                        easing: 'sineIn'
                    })
                    .call(() => {
                        if (card.parent) {
                            card.destroy();
                        }
                        completed++;
                        if (completed >= cardsToRemove.length && onComplete) {
                            onComplete();
                        }
                    })
                    .start();
            });
        } else {
            cardsToRemove.forEach(card => {
                if (card && card.parent) {
                    card.destroy();
                }
            });
            if (onComplete) onComplete();
        }
    }

    /**
     * 获取所有卡牌
     */
    public getCards(): Node[] {
        return this._cards;
    }

    /**
     * 获取卡牌数量
     */
    public getCardCount(): number {
        return this._cards ? this._cards.length : 0;
    }

    /**
     * 更新布局（无动画）
     */
    public updateLayout(): void {
        if (!this._cards || this._cards.length === 0) return;

        for (let i = 0; i < this._cards.length; i++) {
            const card = this._cards[i];
            if (!card) continue;

            const targetX = this.calculateCardX(i);
            card.setPosition(targetX, 0, 0);
        }

        if (this.showDebugBorder) {
            this.drawDebugBorder();
        }
    }

    /**
     * 计算卡牌的X位置（居中排列）
     */
    private calculateCardX(index: number): number {
        const cardCount = this._cards.length;
        if (cardCount === 0) return 0;

        // 计算总宽度
        const totalWidth = cardCount * this.cardWidth + (cardCount - 1) * this.spacing;

        // 居中排列
        const startX = -totalWidth / 2 + this.cardWidth / 2;

        return startX + index * (this.cardWidth + this.spacing);
    }

    /**
     * 获取布局总宽度
     */
    public getTotalWidth(): number {
        if (!this._cards || this._cards.length === 0) return 0;
        const cardCount = this._cards.length;
        return cardCount * this.cardWidth + (cardCount - 1) * this.spacing;
    }

    /**
     * 停止指定卡牌的动画
     */
    private stopTween(card: Node): void {
        const existingTween = this._tweens.get(card);
        if (existingTween) {
            existingTween.stop();
            this._tweens.delete(card);
        }
    }

    onDestroy() {
        this._tweens.forEach(tween => tween.stop());
        this._tweens.clear();
    }
}
