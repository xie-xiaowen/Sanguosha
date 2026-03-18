import { _decorator, Component, Node, Vec3, tween, Tween, easing, Graphics, Color } from 'cc';
const { ccclass, property } = _decorator;

/**
 * Balatro风格手牌布局管理器
 * 核心特性：
 * 1. 固定宽度卡槽 - 自适应容纳任意数量卡牌
 * 2. 动态重叠 - 牌多时自动重叠但保持可见
 */
@ccclass('HandCardLayout')
export class HandCardLayout extends Component {
    @property
    public cardWidth: number = 120;  // 卡牌宽度

    @property
    public cardHeight: number = 180;  // 卡牌高度

    @property
    public slotWidth: number = 800;  // 卡槽总宽度

    @property
    public slotHeight: number = 200;  // 卡槽高度

    @property
    public minSpacing: number = -40;  // 最小间距（负数表示允许重叠）

    @property
    public maxSpacing: number = 60;  // 最大间距

    @property
    public hoverOffsetY: number = 35;  // 悬停时向上偏移

    @property
    public hoverScale: number = 1.15;  // 悬停时缩放

    @property
    public selectedOffsetY: number = 50;  // 选中时向上偏移

    @property
    public selectedScale: number = 1.2;  // 选中时缩放

    @property
    public pushDistance: number = 35;  // 悬停时推开距离

    @property
    public animationDuration: number = 0.25;  // 动画时长

    @property
    public showDebugBorder: boolean = false;  // 显示调试边框

    private _cards: Node[] = [];
    private _hoveredCard: Node = null;
    private _selectedCards: Set<Node> = new Set();
    private _hoverTweens: Map<Node, Tween<Node>> = new Map();
    private _debugGraphics: Graphics = null;

    start() {
        // 创建调试边框的 Graphics 节点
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
        this._debugGraphics.strokeColor = new Color(255, 0, 0, 255); // 红色边框
        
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

        // 绘制矩形边框
        this._debugGraphics.rect(-halfWidth, -halfHeight, this.slotWidth, this.slotHeight);
        this._debugGraphics.stroke();
    }

    /**
     * 注册多张卡牌
     */
    public registerCards(cards: Node[]) {
        if (!cards) return;
        this._cards = cards;
        this.updateLayout();
    }

    /**
     * 添加单张卡牌
     */
    public addCard(card: Node, withAnimation: boolean = true): boolean {
        if (!card) return false;

        this._cards.push(card);

        if (withAnimation) {
            // 入场动画：从下方飞入
            card.setPosition(card.position.x, -200, 0);
            card.setScale(0.5, 0.5, 1);

            tween(card)
                .to(0.3, {
                    position: new Vec3(card.position.x, 0, 0),
                    scale: new Vec3(1, 1, 1)
                }, {
                    easing: 'backOut'
                })
                .call(() => this.updateLayout())
                .start();
        } else {
            this.updateLayout();
        }

        return true;
    }

    /**
     * 移除单张卡牌
     */
    public removeCard(card: Node, withAnimation: boolean = true, onComplete?: () => void): void {
        if (!card || !this._cards) return;

        const index = this._cards.indexOf(card);
        if (index !== -1) {
            this._selectedCards.delete(card);
            this._cards.splice(index, 1);
            this.updateLayout();

            if (withAnimation) {
                tween(card)
                    .to(0.2, {
                        position: new Vec3(card.position.x, -200, 0),
                        scale: new Vec3(0.5, 0.5, 1)
                    }, {
                        easing: 'sineIn'
                    })
                    .call(() => {
                        if (card.parent) {
                            card.destroy();
                        }
                        if (onComplete) onComplete();
                    })
                    .start();
            } else {
                if (card.parent) {
                    card.destroy();
                }
                if (onComplete) onComplete();
            }
        }
    }

    /**
     * 获取所有卡牌
     */
    public getCards(): Node[] {
        return this._cards;
    }

    /**
     * 更新布局 - 固定宽度自适应
     */
    public updateLayout() {
        if (!this._cards || this._cards.length === 0) {
            this._hoveredCard = null;
            return;
        }

        const cardCount = this._cards.length;

        // 计算动态间距：牌越多，间距越小（允许负值实现重叠）
        const spacing = this.calculateDynamicSpacing(cardCount);

        // 计算总宽度
        const totalWidth = cardCount * this.cardWidth + (cardCount - 1) * spacing;

        // 限制总宽度不超过卡槽宽度
        const clampedTotalWidth = Math.min(totalWidth, this.slotWidth);
        
        // 如果总宽度被限制，重新计算间距
        let finalSpacing = spacing;
        if (totalWidth > this.slotWidth) {
            finalSpacing = (this.slotWidth - cardCount * this.cardWidth) / (cardCount - 1);
            finalSpacing = Math.max(this.minSpacing, finalSpacing);
        }

        // 计算起始X位置（居中）
        const finalTotalWidth = cardCount * this.cardWidth + (cardCount - 1) * finalSpacing;
        const startX = -finalTotalWidth / 2 + this.cardWidth / 2;

        // 更新每张卡牌
        for (let i = 0; i < cardCount; i++) {
            const card = this._cards[i];
            if (!card) continue;

            // 基础位置
            const baseX = startX + i * (this.cardWidth + finalSpacing);

            // 悬停/选中状态
            const isHovered = this._hoveredCard === card;
            const isSelected = this._selectedCards.has(card);

            let targetX = baseX;
            let targetY = 0;
            let targetScale = 1;
            let targetRotation = 0;

            if (isHovered || isSelected) {
                // 悬停或选中时上移并放大
                targetY = isSelected ? this.selectedOffsetY : this.hoverOffsetY;
                targetScale = isSelected ? this.selectedScale : this.hoverScale;

                // 悬停时推开相邻卡
                if (!isSelected && this._hoveredCard) {
                    targetX = this.calculatePushedPosition(i, baseX);
                }
            } else if (this._hoveredCard) {
                // 相邻卡被推开
                const hoveredIndex = this._cards.indexOf(this._hoveredCard);
                const distance = i - hoveredIndex;

                if (distance !== 0) {
                    const pushDirection = distance > 0 ? 1 : -1;
                    const pushAmount = this.pushDistance / Math.abs(distance);
                    targetX = baseX + pushDirection * pushAmount;
                    targetScale = 0.95;
                }
            }

            this.animateCard(card, targetX, targetY, targetRotation, targetScale);
        }

        // 绘制调试边框
        if (this.showDebugBorder) {
            this.drawDebugBorder();
        }
    }

    /**
     * 计算动态间距
     * 牌少时间距大，牌多时自动收紧/重叠
     */
    private calculateDynamicSpacing(cardCount: number): number {
        if (cardCount <= 1) return 0;

        // 计算刚好填满卡槽的间距
        const idealSpacing = (this.slotWidth - this.cardWidth) / (cardCount - 1);

        // 限制在 minSpacing 和 maxSpacing 之间
        return Math.max(this.minSpacing, Math.min(this.maxSpacing, idealSpacing));
    }

    /**
     * 计算悬停时的推开位置
     */
    private calculatePushedPosition(index: number, baseX: number): number {
        if (!this._hoveredCard) return baseX;

        const hoveredIndex = this._cards.indexOf(this._hoveredCard);
        const distance = index - hoveredIndex;

        if (distance === 0) return baseX;

        const pushDirection = distance > 0 ? 1 : -1;
        const pushAmount = this.pushDistance * (1 - Math.abs(distance) * 0.3);

        return baseX + pushDirection * pushAmount;
    }

    /**
     * 动画过渡
     */
    private animateCard(card: Node, x: number, y: number, rotation: number, scale: number) {
        this.stopHoverTween(card);

        tween(card)
            .to(this.animationDuration, {
                position: new Vec3(x, y, 0),
                scale: new Vec3(scale, scale, 1),
                angle: rotation
            }, {
                easing: 'elasticOut'
            })
            .start();
    }

    /**
     * 停止动画
     */
    private stopHoverTween(card: Node) {
        const existingTween = this._hoverTweens.get(card);
        if (existingTween) {
            existingTween.stop();
            this._hoverTweens.delete(card);
        }
    }

    /**
     * 处理悬停
     */
    public onCardHover(card: Node, isHovered: boolean) {
        if (isHovered) {
            this._hoveredCard = card;
            this.bringToFront(card);
        } else if (this._hoveredCard === card) {
            this._hoveredCard = null;
        }
        this.updateLayout();
    }

    /**
     * 提升层级
     */
    private bringToFront(card: Node) {
        const parent = card.parent;
        if (parent) {
            card.setSiblingIndex(parent.children.length - 1);
        }
    }

    /**
     * 处理点击/选中
     */
    public onCardClick(card: Node) {
        if (this._selectedCards.has(card)) {
            this._selectedCards.delete(card);
        } else {
            this._selectedCards.add(card);
        }
        this.updateLayout();
    }

    /**
     * 选中卡牌
     */
    public selectCard(card: Node, selected: boolean) {
        if (selected) {
            this._selectedCards.add(card);
        } else {
            this._selectedCards.delete(card);
        }
        this.updateLayout();
    }

    /**
     * 清除选中
     */
    public clearSelection() {
        this._selectedCards.clear();
        this.updateLayout();
    }

    /**
     * 获取选中的卡牌
     */
    public getSelectedCards(): Node[] {
        return Array.from(this._selectedCards);
    }

    /**
     * 设置选中卡牌
     */
    public setSelectedCards(cards: Node[]) {
        this._selectedCards.clear();
        cards.forEach(card => {
            if (this._cards.includes(card)) {
                this._selectedCards.add(card);
            }
        });
        this.updateLayout();
    }

    /**
     * 检查是否选中
     */
    public isCardSelected(card: Node): boolean {
        return this._selectedCards.has(card);
    }

    /**
     * 清除所有卡牌
     */
    public clearCards() {
        this._hoverTweens.forEach(tween => tween.stop());
        this._hoverTweens.clear();
        this._cards = [];
        this._selectedCards.clear();
        this._hoveredCard = null;
    }

    /**
     * 获取布局总宽度
     */
    public getTotalWidth(): number {
        if (!this._cards || this._cards.length === 0) return 0;
        const spacing = this.calculateDynamicSpacing(this._cards.length);
        return this._cards.length * this.cardWidth + (this._cards.length - 1) * spacing;
    }

    /**
     * 获取当前卡牌数量
     */
    public getCardCount(): number {
        return this._cards ? this._cards.length : 0;
    }

    /**
     * 重新排序
     */
    public reorderCards(newOrder: Node[]) {
        if (!newOrder || newOrder.length === 0) return;
        this._cards = newOrder;
        const parent = this.node;
        if (parent) {
            newOrder.forEach((card, index) => {
                card.setSiblingIndex(index);
            });
        }
        this.updateLayout();
    }

    onDestroy() {
        this._hoverTweens.forEach(tween => tween.stop());
        this._hoverTweens.clear();
    }
}
