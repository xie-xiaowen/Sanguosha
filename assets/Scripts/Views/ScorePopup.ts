import { _decorator, Component, Label, Node, Vec3, tween, Color, Sprite } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 计分弹出特效组件
 * 在指定节点位置创建数值弹出动画，然后飞向目标位置
 */
@ccclass('ScorePopup')
export class ScorePopup extends Component {

    @property(Label)
    valueLabel: Label = null!;

    /** 飞向的目标节点 */
    private targetNode: Node = null!;
    /** 飞入完成的回调 */
    private onFlyComplete: () => void = null!;

    /**
     * 播放数值弹出并飞向目标位置的动画
     */
    public playFlyAnimation(
        value: number,
        isChips: boolean,
        startLocalPos: Vec3,
        target: Node,
        onComplete: () => void
    ) {
        this.targetNode = target;
        this.onFlyComplete = onComplete;

        // 初始化位置
        this.node.setPosition(startLocalPos);
        this.node.setScale(new Vec3(0, 0, 1));
        this.node.active = true;

        // 设置标签内容
        const prefix = isChips ? '+' : 'x';
        this.valueLabel.string = `${prefix}${value}`;

        // 根据类型设置颜色
        this.valueLabel.color = isChips
            ? new Color(255, 200, 0, 255)   // 底分：金色
            : new Color(255, 100, 100, 255); // 倍率：红色

        // 1. 弹出动画
        tween(this.node)
            .to(0.15, { scale: new Vec3(1.2, 1.2, 1) }, { easing: 'backOut' })
            // 2. 保持片刻
            .delay(0.3)
            // 3. 飞向目标
            .call(() => {
                if (this.targetNode) {
                    const targetPos = this.targetNode.position.clone();
                    tween(this.node)
                        .to(0.4, {
                            position: new Vec3(targetPos.x, targetPos.y + 50, 0),
                            scale: new Vec3(0.6, 0.6, 1)
                        }, { easing: 'quartIn' })
                        .to(0.15, { scale: new Vec3(0, 0, 1) })
                        .call(() => {
                            this.node.active = false;
                            if (this.onFlyComplete) {
                                this.onFlyComplete();
                            }
                        })
                        .start();
                } else {
                    this.node.active = false;
                    if (this.onFlyComplete) {
                        this.onFlyComplete();
                    }
                }
            })
            .start();
    }

    /**
     * 快速版本：仅在当前位置弹出数值然后消失
     */
    public playQuickPopup(value: number, isChips: boolean, onComplete: () => void = null!) {
        this.node.setScale(new Vec3(0, 0, 1));
        this.node.active = true;

        const prefix = isChips ? '+' : 'x';
        this.valueLabel.string = `${prefix}${value}`;

        this.valueLabel.color = isChips
            ? new Color(255, 200, 0, 255)
            : new Color(255, 100, 100, 255);

        tween(this.node)
            .to(0.15, { scale: new Vec3(1.2, 1.2, 1) }, { easing: 'backOut' })
            .delay(0.4)
            .to(0.1, { scale: new Vec3(0, 0, 1) })
            .call(() => {
                this.node.active = false;
                if (onComplete) onComplete();
            })
            .start();
    }

    /**
     * 在指定节点上创建并播放动画（使用局部坐标）
     */
    public static createOnNode(
        hostNode: Node,
        value: number,
        isChips: boolean,
        localPos: Vec3,
        target: Node,
        onComplete: () => void = null!
    ): ScorePopup {
        const popupNode = new Node('ScorePopup');
        hostNode.addChild(popupNode);

        const label = popupNode.addComponent(Label);
        label.fontSize = 28;
        label.color = new Color(255, 255, 255, 255);
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;

        const popup = popupNode.addComponent(ScorePopup);
        popup.valueLabel = label;
        popup.playFlyAnimation(value, isChips, localPos, target, onComplete);

        return popup;
    }
}
