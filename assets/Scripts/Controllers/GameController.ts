import { _decorator, Component, Node, Prefab, instantiate, Label, tween, Vec3, director } from 'cc';
import { DeckModel } from '../Models/DeckModel';
import { CardView } from '../Views/CardView';
import { HandCardLayout } from '../Views/HandCardLayout';
import { PlayAreaCardLayout } from '../Views/PlayAreaCardLayout';
import { RescueCardSlot } from '../Views/RescueCardSlot';
import { RescueCardView } from '../Views/RescueCardView';
import { CardEffect, CardType, HAND_CONFIG} from '../Config/GameEnums';
import { HandEvaluator } from '../Core/HandEvaluator';
import { GeneralManager } from '../Core/GeneralManager';
import { PlayerData } from '../Core/PlayerData';
import { BossManager } from '../Core/BossManager';
import { RescueCardData } from '../Config/RescueCardConfig';
import { ScorePopup } from '../Views/ScorePopup';
const { ccclass, property } = _decorator;

/**
 * GameController - 游戏主控制器
 * 负责管理游戏的核心流程，包括：
 * - 手牌管理和展示
 * - 出牌/弃牌逻辑
 * - 分数计算与结算
 * - 关卡进度管理
 * - UI 状态更新
 */
@ccclass('GameController')
export class GameController extends Component {
    // ==================== UI 组件引用 ====================
    @property(Prefab)
    cardPrefab: Prefab = null!;              // 卡牌预制体

    @property(Label)
    scoreLabel: Label = null!;               // 分数显示标签

    @property(Node)
    handArea: Node = null!;                  // 手牌区域节点

    @property(HandCardLayout)
    handCardLayout: HandCardLayout = null!; // 手牌布局管理器

    @property(Node)
    playArea: Node = null!;                  // 出牌区域节点

    @property(PlayAreaCardLayout)
    playAreaLayout: PlayAreaCardLayout = null!; // 出牌区布局管理器

    @property(RescueCardSlot)
    rescueCardSlot: RescueCardSlot = null!;   // 救援卡槽

    @property(Prefab)
    rescueCardPrefab: Prefab = null!;        // 救援卡预制体

    @property(Label)
    deckCountLabel: Label = null!;           // 牌堆剩余数量

    @property(Label)
    playLimitLabel: Label = null!;           // 出牌次数限制

    @property(Label)
    discardLimitLabel: Label = null!;        // 弃牌次数限制

    @property(Label)
    goldLabel: Label = null!;                // 金币数量

    @property(Label)
    generalNameLabel: Label = null!;         // 武将名称

    @property(Label)
    levelLabel: Label = null!;               // 关卡等级

    @property(Label)
    bossDescLabel: Label = null!;             // Boss 描述

    @property(Label)
    handLevelNotice: Label = null!;           // 牌型加成提示

    @property(Label)
    handTypeNameLabel: Label = null!;         // 当前牌型名称

    @property(Label)
    baseChipsLabel: Label = null!;            // 底分显示

    @property(Label)
    baseMultLabel: Label = null!;            // 倍率显示

    // ==================== 游戏状态数据 ====================
    private deck: DeckModel = new DeckModel();           // 牌堆模型
    private selectedCards: CardView[] = [];             // 当前选中的卡牌
    private currentScore: number = 0;                    // 当前得分
    private targetScore: number = 100;                  // 目标分数
    private refillhandCount: number = 5;                // 初始手牌数量

    private playSlots: number = 4;                      // 剩余出牌次数
    private discardSlots: number = 4;                  // 剩余弃牌次数
    private gold: number = 0;                           // 金币数量

    /** 是否正在结算中（结算期间禁止所有交互，防止玩家在动画中重复操作） */
    private isSettling: boolean = false;
    /** 出牌区是否处于活跃状态（卡牌从出牌区移回手牌时禁止点击手牌） */
    private isPlayAreaActive: boolean = false;

    // ==================== 计分演出相关 ====================
    /** 计分演出节点容器 */
    private scoringContainer: Node = null!;
    /** 计分演出时当前遍历到的卡牌索引 */
    private scoringCardIndex: number = 0;
    /** 计分演出时计算出的总底分 */
    private scoringTotalChips: number = 0;
    /** 计分演出时计算出的总倍率 */
    private scoringTotalMult: number = 0;

    // ==================== 生命周期方法 ====================

    start() {
        // 创建计分演出容器节点
        this.scoringContainer = new Node('ScoringContainer');
        this.node.addChild(this.scoringContainer);

        // 根据当前武将初始化游戏参数
        const general = GeneralManager.instance.currentGeneral;
        this.generalNameLabel.string = `武将: ${general.name}`;

        // 从武将配置中获取初始出牌/弃牌次数
        this.playSlots = general.basePlaySlots;
        this.discardSlots = general.baseDiscardSlots;

        // 初始化救援卡区域
        this.initRescueCards();

        // 重置游戏状态并开始游戏
        this.resetGameStatus();
        this.startGame();
    }

    // ==================== 初始化方法 ====================

    /**
     * 初始化救援卡区域
     * 根据玩家拥有的救援卡数据，创建对应的卡牌实例
     */
    private initRescueCards() {
        if (!this.rescueCardSlot) return;

        const ownedCards = PlayerData.instance.ownedRescueCards;
        for (let i = 0; i < ownedCards.length; i++) {
            const cardData = ownedCards[i];
            // 每张卡延迟 0.08 秒入场，营造依次出现的效果
            const delay = i * 0.08;
            this.addRescueCardToSlot(cardData, delay);
        }
    }

    /**
     * 向救援卡槽添加一张救援卡
     * @param cardData - 救援卡数据
     * @param delay - 入场延迟时间（秒）
     */
    public addRescueCardToSlot(cardData: RescueCardData, delay: number = 0) {
        if (!this.rescueCardPrefab || !this.rescueCardSlot) {
            console.warn('[GameController] 救援卡预制体或卡槽未设置');
            return;
        }

        // 实例化卡牌并初始化
        const cardNode = instantiate(this.rescueCardPrefab);
        const cardView = cardNode.getComponent(RescueCardView);
        if (cardView) {
            cardView.init(cardData);
        }

        // 添加到卡槽（带入场动画）
        this.rescueCardSlot.addRescueCard(cardNode, true, delay);
    }

    /**
     * 重置游戏状态
     * 用于新游戏开始或重新开始时调用
     */
    private resetGameStatus() {
        const general = GeneralManager.instance.currentGeneral;
        this.currentScore = 0;
        this.playSlots = general.basePlaySlots;
        this.discardSlots = general.baseDiscardSlots;
        this.updateLimitUI();
        this.updateScoreUI();
        this.goldLabel.string = `金币: ${PlayerData.instance.gold}`;
    }

    /**
     * 更新出牌/弃牌次数限制 UI
     */
    private updateLimitUI() {
        this.playLimitLabel.string = `出牌次数: ${this.playSlots}`;
        this.discardLimitLabel.string = `弃牌次数: ${this.discardSlots}`;
    }

    // ==================== 游戏流程控制 ====================

    /**
     * 开始游戏
     * 初始化牌堆、设置关卡目标、处理 Boss 状态、抽初始手牌
     */
    startGame() {
        const pd = PlayerData.instance;
        this.targetScore = pd.getTargetScore();
        this.levelLabel.string = `关卡: ${pd.currentLevel}`;

        // Boss 关卡特殊处理：显示 debuff 描述
        if (pd.isBossStage()) {
            this.bossDescLabel.node.active = true;
            this.bossDescLabel.string = BossManager.getBossDebuffDescription();
        } else {
            this.bossDescLabel.node.active = false;
        }

        // 初始化牌堆并抽初始手牌
        this.deck.initDeck();
        this.updateScoreUI();
        this.updateDeckUI();
        this.drawInitialHand();
    }

    /**
     * 抽初始手牌
     */
    private drawInitialHand() {
        this.refillHand(this.refillhandCount);
    }

    /**
     * 补充手牌
     * @param count - 要补充的卡牌数量
     */
    private refillHand(count: number) {
        // 从牌堆抽取卡牌
        const newCards = this.deck.drawCards(count);

        newCards.forEach(model => {
            // 创建卡牌节点
            const cardNode = instantiate(this.cardPrefab);
            const cardView = cardNode.getComponent(CardView)!;
            // 初始化卡牌，绑定点击回调
            cardView.init(model, (card) => this.onCardClicked(card));

            // 初始缩放为 0，带入场动画
            cardNode.setScale(new Vec3(0, 0, 0));
            this.handArea.addChild(cardNode);

            // 添加到手牌布局管理器
            if (this.handCardLayout) {
                this.handCardLayout.addCard(cardNode, false);
            }

            // 入场动画：缩放从 0 变到 1
            tween(cardNode)
                .to(0.2, { scale: new Vec3(1, 1, 1) })
                .start();
        });

        this.updateDeckUI();
    }

    /**
     * 更新牌堆剩余数量显示
     */
    private updateDeckUI() {
        this.deckCountLabel.string = this.deck.getRemainingCount().toString();
    }

    // ==================== 卡牌交互 ====================

    /**
     * 处理卡牌点击事件
     * @param card - 被点击的卡牌视图
     */
    private onCardClicked(card: CardView) {
        // 结算中禁止所有交互（防止动画播放时玩家重复操作）
        if (this.isSettling) {
            return;
        }

        // 出牌区活跃时不允许点击手牌
        if (this.isPlayAreaActive) {
            return;
        }

        // 最多只能选中 3 张卡牌
        if (!card.getIsSelected() && this.selectedCards.length >= 3) {
            return;
        }

        // 切换选中状态
        card.toggleSelect();

        if (card.getIsSelected()) {
            // 选中：添加到选中列表，更新布局高亮
            this.selectedCards.push(card);
            if (this.handCardLayout) {
                this.handCardLayout.selectCard(card.node, true);
            }
        } else {
            // 取消选中：从列表移除，取消高亮
            const index = this.selectedCards.indexOf(card);
            if (index > -1) this.selectedCards.splice(index, 1);
            if (this.handCardLayout) {
                this.handCardLayout.selectCard(card.node, false);
            }
        }

        // 更新手牌预览（显示当前选中牌的牌型和分数）
        this.updateHandPreview();
    }

    // ==================== 出牌与弃牌 ====================

    /**
     * 出牌按钮点击处理
     * 将选中的卡牌移动到出牌区域
     */
    public onPlayButtonClick() {
        // 结算中禁止出牌
        if (this.isSettling) return;

        const count = this.selectedCards.length;
        // 验证：需要有出牌次数，且选中了 1-3 张牌
        if (this.playSlots <= 0 || count < 1 || count > 3) return;

        this.moveCardsToPlayArea();
    }

    /**
     * 将选中的卡牌移动到出牌区域
     * 执行以下步骤：
     * 1. 禁止所有交互
     * 2. 从手牌布局移除
     * 3. 添加到出牌区布局（带动画）
     * 4. 动画完成后执行结算
     */
    private moveCardsToPlayArea() {
        if (this.selectedCards.length === 0) return;

        // 立即标记出牌区为活跃状态，禁止所有交互
        // （必须在动画开始前设置，防止玩家在动画播放时重复操作）
        this.isSettling = true;
        this.isPlayAreaActive = true;

        // 收集要移动的卡牌节点
        const cardsToMove: Node[] = [];

        // 依次移动每张卡牌到展示区
        this.selectedCards.forEach((card) => {
            // 从手牌布局中移除
            if (this.handCardLayout) {
                const cards = this.handCardLayout.getCards();
                const cardIndex = cards.indexOf(card.node);
                if (cardIndex > -1) {
                    cards.splice(cardIndex, 1);
                }
            }
            cardsToMove.push(card.node);
        });

        // 更新手牌布局（其他卡牌自动收拢）
        if (this.handCardLayout) {
            this.handCardLayout.updateLayout();
        }

        // 将卡牌添加到展示区布局管理器（带入场动画）
        if (this.playAreaLayout) {
            this.playAreaLayout.addCards(cardsToMove, true, 0.1);

            // 等待所有卡牌动画完成后执行计分逻辑
            // 延迟时间 = 每张卡延迟(0.1s) * 数量 + 基础动画(0.3s) + 缓冲(0.1s)
            const totalDelay = cardsToMove.length * 0.1 + 0.3 + 0.1;
            this.scheduleOnce(() => {
                this.onCardsPlayedToArea();
            }, totalDelay);
        } else {
            // 如果没有布局管理器，直接添加
            cardsToMove.forEach((card, index) => {
                this.playArea.addChild(card);
                if (index === cardsToMove.length - 1) {
                    this.scheduleOnce(() => {
                        this.onCardsPlayedToArea();
                    }, 0.3);
                }
            });
        }
    }

    /**
     * 卡牌进入出牌区后的结算处理
     * 1. 策略牌（单张锦囊牌）：直接触发效果
     * 2. 普通牌型：播放计分演出动画
     */
    private onCardsPlayedToArea() {
        // 结算逻辑（isSettling 已在 moveCardsToPlayArea 中设置）

        const count = this.selectedCards.length;
        const models = this.selectedCards.map(v => v.getModel());

        // 策略牌（单张锦囊牌）特殊处理：直接触发效果
        if (models.length === 1 && models[0].type === CardType.Strategy) {
            this.handleCardEffect(models[0].effect);
            this.selectedCards = [];
            this.playSlots--;
            // 策略牌直接结束，恢复交互
            this.isSettling = false;
            this.isPlayAreaActive = false;
            console.log("已出牌");
            return;
        }

        // 普通出牌：消耗一次出牌机会
        this.playSlots--;

        // 应用当前武将的特殊能力
        const general = GeneralManager.instance.currentGeneral;
        BossManager.applyDebuff(models);

        // 武圣技能：杀的点数+5
        if (general.specialAbility === "WuSheng") {
            models.forEach(m => {
                if (m.effect === CardEffect.Sha) {
                    console.log("触发武圣：杀的点数+5");
                }
            });
        }

        // ==================== 开始计分演出 ====================
        this.startScoringShow(count);
    }

    // ==================== 计分演出系统 ====================

    /**
     * 开始计分演出
     * 从左到右依次遍历卡牌，播放激活动画和数值飞入效果
     * @param count 补牌数量
     */
    private startScoringShow(count: number) {
        // 初始化计分演出参数
        this.scoringCardIndex = 0;
        this.scoringTotalChips = 0;
        this.scoringTotalMult = 0;

        // 获取牌型评估结果（用于显示最终牌型）
        const cardModels = this.selectedCards.map(c => c.getModel());
        const result = HandEvaluator.evaluate(cardModels, GeneralManager.instance.currentGeneral);

        // 显示牌型名称
        this.handTypeNameLabel.string = `当前牌型: ${result.type}`;

        // 更新底分/倍率显示为初始值
        this.updateScoringUI(0, 0);

        // 开始从左到右遍历卡牌
        this.playNextCardAnimation(count, result);
    }

    /**
     * 播放下一张卡牌的动画
     */
    private playNextCardAnimation(refillCount: number, result: any) {
        // 检查是否还有未处理的卡牌
        if (this.scoringCardIndex >= this.selectedCards.length) {
            this.onScoringShowComplete(refillCount, result);
            return;
        }

        // 获取当前卡牌
        const cardView = this.selectedCards[this.scoringCardIndex];
        const cardModel = cardView.getModel();

        // 计算这张卡提供的底分和倍率
        const cardChips = this.getCardChipsValue(cardModel, result.type);
        const cardMult = this.getCardMultValue(cardModel, result.type);

        // 记录累计分数
        this.scoringTotalChips += cardChips;
        this.scoringTotalMult += cardMult;

        // 播放卡牌激活动画
        cardView.playActivateAnimation(() => {
            // 动画完成后，播放数值飞入效果
            this.playScorePopup(cardView.node, cardChips, cardMult, () => {
                // 数值飞入完成后，更新UI显示
                this.updateScoringUI(this.scoringTotalChips, this.scoringTotalMult);

                // 延迟后处理下一张卡牌
                this.scheduleOnce(() => {
                    this.scoringCardIndex++;
                    this.playNextCardAnimation(refillCount, result);
                }, 0.2);
            });
        });
    }

    /**
     * 播放分数弹出动画
     */
    private playScorePopup(cardNode: Node, chips: number, mult: number, onComplete: () => void) {
        const localPos = cardNode.position.clone();

        if (chips > 0) {
            ScorePopup.createOnNode(
                this.scoringContainer,
                chips,
                true,
                localPos,
                this.baseChipsLabel.node,
                () => {
                    if (mult > 0) {
                        this.playMultPopup(cardNode, mult, onComplete);
                    } else {
                        if (onComplete) onComplete();
                    }
                }
            );
        } else {
            if (mult > 0) {
                this.playMultPopup(cardNode, mult, onComplete);
            } else {
                if (onComplete) onComplete();
            }
        }
    }

    /**
     * 播放倍率弹出动画
     */
    private playMultPopup(cardNode: Node, mult: number, onComplete: () => void) {
        const localPos = cardNode.position.clone();
        ScorePopup.createOnNode(
            this.scoringContainer,
            mult,
            false,
            localPos,
            this.baseMultLabel.node,
            onComplete
        );
    }

    /**
     * 获取卡牌的底分贡献值
     */
    private getCardChipsValue(cardModel: any, handType: string): number {
        return Math.max(1, cardModel.rank || 1);
    }

    /**
     * 获取卡牌的倍率贡献值
     */
    private getCardMultValue(cardModel: any, handType: string): number {
        switch (handType) {
            case 'HighCard': return 0;
            case 'Pair': return cardModel.rank >= 10 ? 1 : 0;
            case 'ThreeOfAKind': return 2;
            case 'Straight': return 3;
            case 'Flush': return 4;
            case 'FullHouse': return 6;
            case 'FourOfAKind': return 8;
            case 'StraightFlush': return 10;
            default: return 0;
        }
    }

    /**
     * 更新计分UI显示
     */
    private updateScoringUI(chips: number, mult: number) {
        this.baseChipsLabel.string = `底分: ${chips}`;
        this.baseMultLabel.string = `倍率: ${mult}`;
    }

    /**
     * 计分演出完成
     */
    private onScoringShowComplete(refillCount: number, result: any) {
        const bonus = PlayerData.instance.handLevels[result.type] || { chips: 0, mult: 0 };
        if (bonus.chips > 0 || bonus.mult > 0) {
            this.handLevelNotice.string = `+${bonus.chips}底分 / x${bonus.mult}倍率`;
            tween(this.handLevelNotice.node)
                .to(0.15, { scale: new Vec3(1.3, 1.3, 1) }, { easing: 'backOut' })
                .to(0.3, { scale: new Vec3(1, 1, 1) })
                .start();
        }

        const finalChips = this.scoringTotalChips + bonus.chips;
        const finalMult = this.scoringTotalMult + bonus.mult;
        const turnScore = finalChips * finalMult;
        this.currentScore += turnScore;

        if (bonus.chips > 0 || bonus.mult > 0) {
            this.scheduleOnce(() => {
                this.handTypeNameLabel.string = `最终得分: ${turnScore}`;
                this.scheduleOnce(() => {
                    this.finishScoringShow(refillCount, turnScore);
                }, 1.0);
            }, 0.5);
        } else {
            this.scheduleOnce(() => {
                this.finishScoringShow(refillCount, turnScore);
            }, 0.5);
        }

        console.log(`打牌：${result.type}，底分：${finalChips}，倍率：${finalMult}，总分：${turnScore}`);
    }

    /**
     * 完成计分演出
     */
    private finishScoringShow(refillCount: number, turnScore: number) {
        this.clearPlayArea();
        this.refillHand(refillCount);
        this.updateScoreUI();
        this.updateLimitUI();
        this.checkGameStatus();
        this.isSettling = false;
        this.isPlayAreaActive = false;
    }

    /**
     * 清除出牌区域的所有卡牌
     * 用于回合开始时或特定技能触发时
     * @param animate - 是否播放销毁动画
     */
    private clearPlayArea() {
        // 使用展示区布局管理器清除卡牌
        if (this.playAreaLayout) {
            this.playAreaLayout.clearCards(true);
        } else {
            // 备用方案：直接销毁所有子节点
            this.playArea.children.forEach(child => {
                tween(child)
                    .to(0.2, { scale: new Vec3(0, 0, 1) })
                    .call(() => child.destroy())
                    .start();
            });
        }
        this.selectedCards = [];
        // 解除出牌区锁定，允许再次点击手牌
        this.isPlayAreaActive = false;
    }

    /**
     * 弃牌按钮点击处理
     * 弃掉选中的手牌并补牌
     */
    public onDiscardButtonClick() {
        // 结算中禁止弃牌
        if (this.isSettling) return;

        if (this.discardSlots <= 0 || this.selectedCards.length === 0) return;

        // 开始结算，禁止所有交互
        this.isSettling = true;

        this.discardSlots--;
        const count = this.selectedCards.length;

        // 从手牌布局中移除选中的卡牌
        if (this.handCardLayout) {
            this.selectedCards.forEach(card => {
                this.handCardLayout.removeCard(card.node, true);
            });
        }

        this.selectedCards = [];

        // 延迟后补牌并更新UI
        this.scheduleOnce(() => {
            this.refillHand(count);
            this.updateLimitUI();
            // 结算完成，解除锁定
            this.isSettling = false;
        }, 0.1);

        console.log(`弃牌：${count}张`);
    }

    // ==================== 游戏状态检查 ====================

    /**
     * 检查游戏状态
     * 判断是否达标过关或次数耗尽
     */
    private checkGameStatus() {
        if (this.currentScore >= this.targetScore) {
            console.log("分数达标，准备进入结算...");
            this.settleLevel(true);
        } else if (this.playSlots <= 0) {
            console.log("次数用尽，准备进入结算...");
            this.settleLevel(false);
        }
    }

    /**
     * 关卡结算
     * @param win - 是否获胜
     */
    private settleLevel(win: boolean) {
        if (win) {
            // 计算奖励：基础奖励 + 根据剩余出牌次数的加成
            let reward = 10 + (this.playSlots * 5);

            // 奸雄技能：额外获得 2 金币
            const general = GeneralManager.instance.currentGeneral;
            if (general.specialAbility === "JianXiong") {
                reward += 2;
            }

            // 发放奖励
            PlayerData.instance.gold += reward;
            this.goldLabel.string = `金币: ${PlayerData.instance.gold}`;

            console.log(`关卡过关！获得金币: ${reward}, 总金币: ${PlayerData.instance.gold}`);

            // 加载商店场景
            director.loadScene("ShopScene", (err) => {
                if (err) console.error("加载商店场景失败:", err);
            });

            // 更新关卡进度
            const pd = PlayerData.instance;
            if (pd.currentStage < 3) {
                pd.currentStage += 1;  // 同一关卡的下一小节
            } else {
                pd.currentLevel++;    // 进入下一关
                pd.currentStage = 1;
            }

            // 通关检查：共 10 关，通关后解锁新武将
            if (pd.currentLevel > 9) {
                alert("通关全军！大汉江山已定！");
                this.unlockNewGeneralAfterVictory();
                director.loadScene("SelectScene");
                return;
            }
        } else {
            // 游戏失败
            alert("游戏结束：出牌次数耗尽，未能达成目标。");
        }
    }

    /**
     * 处理卡牌效果（策略牌/锦囊牌）
     * @param effect - 卡牌效果类型
     */
    private handleCardEffect(effect: CardEffect) {
        switch (effect) {
            case CardEffect.WuZhong:
                console.log("触发：无中生有！额外抽2张牌");
                this.refillHand(2);
                break;
            case CardEffect.Tao:
                console.log("触发：桃！恢复生命值（如果有的话）");
                break;
        }
    }

    /**
     * 更新分数显示
     */
    private updateScoreUI() {
        this.scoreLabel.string = `分数: ${this.currentScore} / 目标: ${this.targetScore}`;
    }

    /**
     * 更新手牌预览
     * 根据当前选中的卡牌，显示预估的牌型和分数
     */
    private updateHandPreview() {
        if (this.selectedCards.length === 0) {
            this.handTypeNameLabel.string = "未选中";
            this.baseChipsLabel.string = "底分: 0";
            this.baseMultLabel.string = "倍率: 0";
            return;
        }

        const cardModels = this.selectedCards.map(v => v.getModel());
        const result = HandEvaluator.evaluate(cardModels, GeneralManager.instance.currentGeneral);
        const levelBonus = PlayerData.instance.handLevels[result.type] || { chips: 0, mult: 0 };

        this.handTypeNameLabel.string = `当前牌型: ${result.type}`;

        const config = HAND_CONFIG[result.type];
        this.baseChipsLabel.string = `底分: ${config.chips}`;
        this.baseMultLabel.string = `倍率: ${config.mult}`;
    }

    /**
     * 通关后解锁新武将
     */
    private unlockNewGeneralAfterVictory() {
        const allGenerals = GeneralManager.instance.getAllGenerals();
        const unlockedIds = PlayerData.instance.getUnlockedGenerals();

        // 找出未解锁的武将
        const lockedGenerals = allGenerals.filter(g => !unlockedIds.includes(g.id));

        if (lockedGenerals.length > 0) {
            // 随机解锁一个未解锁的武将
            const randomIndex = Math.floor(Math.random() * lockedGenerals.length);
            const newGeneral = lockedGenerals[randomIndex];
            PlayerData.instance.unlockGeneral(newGeneral.id);
            alert(`恭喜解锁新武将: ${newGeneral.name}！`);
        } else {
            alert("恭喜通关！所有武将已解锁！");
        }
    }
}
