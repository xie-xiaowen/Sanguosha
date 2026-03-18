import { _decorator, Component, Node, Prefab, instantiate, Label, tween, Vec3, director } from 'cc';
import { DeckModel } from '../Models/DeckModel';
import { CardView } from '../Views/CardView';
import { HandCardLayout } from '../Views/HandCardLayout';
import { RescueCardSlot } from '../Views/RescueCardSlot';
import { RescueCardView } from '../Views/RescueCardView';
import { CardEffect, CardType, HAND_CONFIG} from '../Config/GameEnums';
import { HandEvaluator } from '../Core/HandEvaluator';
import { GeneralManager } from '../Core/GeneralManager';
import { PlayerData } from '../Core/PlayerData';
import { BossManager } from '../Core/BossManager';
import { RescueCardData } from '../Config/RescueCardConfig';
const { ccclass, property } = _decorator;

@ccclass('GameController')
export class GameController extends Component {
    @property(Prefab)
    cardPrefab: Prefab = null!; // 关联我们刚才做的卡牌预制体

    @property(Label)
    scoreLabel: Label = null!;

    @property(Node)
    handArea: Node = null!;     // 关联屏幕上的手牌区

    @property(HandCardLayout)
    handCardLayout: HandCardLayout = null!;  // 手牌布局管理器

    @property(RescueCardSlot)
    rescueCardSlot: RescueCardSlot = null!;  // 救援卡卡槽

    @property(Prefab)
    rescueCardPrefab: Prefab = null!;  // 救援卡预制体

    // 新增：牌堆数量显示
    @property(Label) 
    deckCountLabel: Label = null!;

    @property(Label) 
    playLimitLabel: Label = null!; // 显示剩余可打牌次数

    @property(Label)
    discardLimitLabel: Label = null!; // 显示剩余可弃牌次数

    @property(Label)
    goldLabel: Label = null!; // 显示玩家金币

    @property(Label)
    generalNameLabel: Label = null!; // 显示当前武将名称

    @property(Label)
    levelLabel: Label = null!; // 显示当前关卡

    @property(Label)
    bossDescLabel: Label = null!; // 显示 Boss 关卡的特殊规则描述

    @property(Label)
    handLevelNotice: Label = null!; // 显示当前牌型和等级加成

    @property(Label)
    handTypeNameLabel: Label = null!; // 显示当前牌型名称

    @property(Label)
    baseChipsLabel: Label = null!; // 显示当前牌型的额外加分

    @property(Label)
    baseMultLabel: Label = null!; // 显示当前牌型的额外倍率

    private deck: DeckModel = new DeckModel();
    private selectedCards: CardView[] = []; // 当前选中的卡牌视图
    private currentScore: number = 0;
    private targetScore: number = 100;
    private refillhandCount: number = 5; // 每次补牌的数量（初始为8）

    private playSlots: number = 4; // 剩余出牌次数
    private discardSlots: number = 4; // 剩余弃牌次数
    private gold: number = 0; // 玩家金币


    start() {
        const general = GeneralManager.instance.currentGeneral;
        this.generalNameLabel.string = `武将: ${general.name}`;
    
        // 根据武将初始化次数
        this.playSlots = general.basePlaySlots;
        this.discardSlots = general.baseDiscardSlots;
        
        // 初始化救援卡槽
        this.initRescueCards();
        
        this.resetGameStatus();
        this.startGame();
    }

    /**
     * 初始化已拥有的救援卡
     */
    private initRescueCards() {
        if (!this.rescueCardSlot) return;

        const ownedCards = PlayerData.instance.ownedRescueCards;
        for (let i = 0; i < ownedCards.length; i++) {
            const cardData = ownedCards[i];
            // 使用 staggerDelay 间隔，让卡槽内部控制动画顺序
            const delay = i * 0.08;
            this.addRescueCardToSlot(cardData, delay);
        }
    }

    /**
     * 添加救援卡到卡槽
     * @param cardData 救援卡数据
     * @param delay 延迟时间（秒）
     */
    public addRescueCardToSlot(cardData: RescueCardData, delay: number = 0) {
        if (!this.rescueCardPrefab || !this.rescueCardSlot) {
            console.warn('[GameController] 救援卡预制体或卡槽未设置');
            return;
        }

        const cardNode = instantiate(this.rescueCardPrefab);

        // 初始化救援卡视图
        const cardView = cardNode.getComponent(RescueCardView);
        if (cardView) {
            cardView.init(cardData);
        } else {
            console.warn('[GameController] 救援卡预制体缺少 RescueCardView 组件');
        }

        this.rescueCardSlot.addRescueCard(cardNode, true, delay);
    }

    private resetGameStatus() {
        const general = GeneralManager.instance.currentGeneral;
        this.currentScore = 0;
        this.playSlots = general.basePlaySlots;
        this.discardSlots = general.baseDiscardSlots;
        this.updateLimitUI();
        this.updateScoreUI();
        this.goldLabel.string = `金币: ${PlayerData.instance.gold}`;
    }

    private updateLimitUI() {
        this.playLimitLabel.string = `出牌次数: ${this.playSlots}`;
        this.discardLimitLabel.string = `弃牌次数: ${this.discardSlots}`;    
    }

    startGame() {
        const pd = PlayerData.instance;
        this.targetScore = pd.getTargetScore(); // 根据当前关卡设置目标分数
        this.levelLabel.string = `关卡: ${pd.currentLevel}`;

        // 如果是 Boss 关， 显示提示
        if (pd.isBossStage()) {
            this.bossDescLabel.node.active = true;
            this.bossDescLabel.string = BossManager.getBossDebuffDescription();
        } else {
            this.bossDescLabel.node.active = false;
        }

        this.deck.initDeck();
        this.updateScoreUI();
        this.updateDeckUI(); // 初始化牌堆数字
        this.drawInitialHand();
    }

    // 初始发牌
    private drawInitialHand() {
        this.refillHand(this.refillhandCount);
    }

    // 核心逻辑：补牌函数
    private refillHand(count: number) {
        const newCards = this.deck.drawCards(count);

        newCards.forEach(model => {
            const cardNode = instantiate(this.cardPrefab);
            const cardView = cardNode.getComponent(CardView)!;
            cardView.init(model, (card) => this.onCardClicked(card));

            cardNode.setScale(new Vec3(0, 0, 0)); // 初始大小为0
            this.handArea.addChild(cardNode);

            // 添加到布局管理器（外部已有动画，传入false避免重复）
            if (this.handCardLayout) {
                this.handCardLayout.addCard(cardNode, false);
            }

            tween(cardNode)
                .to(0.2, { scale: new Vec3(1, 1, 1) }) // 0.2秒内变回原大
                .start();
        });

        this.updateDeckUI();
    }

    // 更新牌堆数字
    private updateDeckUI() {
        this.deckCountLabel.string = this.deck.getRemainingCount().toString();
    }



    // 处理卡牌点击
    private onCardClicked(card: CardView) {

        if (!card.getIsSelected() && this.selectedCards.length >= 3) {
            // 小丑牌最多选5张
            return;
        }

        card.toggleSelect();

        if (card.getIsSelected()) {
            this.selectedCards.push(card);
            // 更新布局：选中的卡弹起
            if (this.handCardLayout) {
                this.handCardLayout.selectCard(card.node, true);
            }
        } else {
            const index = this.selectedCards.indexOf(card);
            if (index > -1) this.selectedCards.splice(index, 1);
            // 更新布局：取消选中的卡回落
            if (this.handCardLayout) {
                this.handCardLayout.selectCard(card.node, false);
            }
        }

        // 【新增】每次点击后刷新预览
        this.updateHandPreview();
    }

    // 绑定给“出牌”按钮的点击事件
    public onPlayButtonClick() {
        const count = this.selectedCards.length;
        if (this.playSlots <= 0 || count < 1 || count > 3) return;


        const models = this.selectedCards.map(v => v.getModel());
        if (models.length === 1 && models[0].type === CardType.Strategy) {
            this.handleCardEffect(models[0].effect);

            // 从布局管理器中移除卡牌（会自动销毁）
            if (this.handCardLayout) {
                this.selectedCards.forEach(card => {
                    this.handCardLayout.removeCard(card.node, true, () => {
                        // 动画完成后的回调（如果需要）
                    });
                });
            }

            this.selectedCards = [];
            console.log("已出牌");
            return;
        }


        // 消耗次数
        this.playSlots--;


        const general = GeneralManager.instance.currentGeneral;

        // 计分前先应用 Boss Debuff (如果有的话)
        BossManager.applyDebuff(models);

        // --- 技能干预：关羽 武圣 ---
        if (general.specialAbility === "WuSheng") {
            models.forEach(m => {
                if (m.effect === CardEffect.Sha) {
                    // 这里我们可以临时给这个model加分，或者在计算总分时加
                    // 为了演示简单，我们直接给逻辑加分
                    console.log("触发武圣：杀的点数+5");
                }
            });
        }


        let playCount = this.selectedCards.length; // 记录打了多少张
        // let turnScore = 0;

        //  提取数据模型
        const model = this.selectedCards.map(c => c.getModel());

        // 当前武将
        const currentGeneral = GeneralManager.instance.currentGeneral;

        // 运行判定算法
        const result = HandEvaluator.evaluate(model, currentGeneral);

        const bonus = PlayerData.instance.handLevels[result.type] || { chips: 0, mult: 0 };
        if (bonus.chips > 0 || bonus.mult > 0) {
            // 简单的缩放动画，体现“等级加成生效”
            tween(this.handLevelNotice.node)
                .to(0.1, { scale: new Vec3(1.2, 1.2, 1) })
                .to(0.1, { scale: new Vec3(1, 1, 1) })
                .start();
        }

        // 计算最终得分
        const turnScore = result.totalChips * result.totalMult;
        this.currentScore += turnScore;

        console.log(`打牌：${result.type}，总分：${turnScore}`);

        // 销毁卡牌并补牌

        // 从布局管理器中移除卡牌（会自动销毁）
        if (this.handCardLayout) {
            this.selectedCards.forEach(card => {
                this.handCardLayout.removeCard(card.node, true);
            });
        }

        this.selectedCards = [];

        this.scheduleOnce(() => {
            this.refillHand(count);
            this.updateScoreUI();
            this.updateLimitUI();
            this.checkGameStatus();

                // 胜负判定
            // if (this.currentScore >= this.targetScore) {
            //     this.scoreLabel.string = "胜利！";
            // }
        }, 0.1);

        // this.selectedCards.forEach(card => {
        //     // 1. 处理基础分（小丑牌逻辑）
        //     turnScore += card.getModel().getBaseChips();

        //     // 2. 处理特殊效果（三国杀逻辑）
        //     this.handleCardEffect(card.getModel().effect);

        //     card.node.destroy(); // 销毁节点
        // });

        // this.currentScore += turnScore;
        // this.selectedCards = [];
        // this.updateScoreUI();

        // --- 核心改动：打完牌后立即补满 ---
        // 延迟一帧或者等待销毁完成后补牌，避免 Layout 计算混乱
        // this.scheduleOnce(() => {
        //     let handAreaCount = this.handArea.children.length;
        //     if (handAreaCount < 8) {
        //         playCount = (handAreaCount + playCount) > this.refillhandCount ? this.refillhandCount - handAreaCount : playCount;
        //         this.refillHand(playCount);
        //     }
        // }, 0.1);

        // // 胜负判定
        // if (this.currentScore >= this.targetScore) {
        //     this.scoreLabel.string = "胜利！";
        // }
    }

    private checkGameStatus() {
        if (this.currentScore >= this.targetScore) {
            console.log("分数达标，准备进入结算...");
            this.settleLevel(true);
        } else if (this.playSlots <= 0) {
            console.log("次数用尽，准备进入结算...");
            this.settleLevel(false);
        }
    }

    private settleLevel(win: boolean) {
        if (win) {
            // 计算奖励：基础关卡金币(如10) + 剩余出牌次数 * 5
            let reward = 10 + (this.playSlots * 5);

            // 曹操技能：战斗结算金币 +2
            const general = GeneralManager.instance.currentGeneral;
            if (general.specialAbility === "JianXiong") {
                reward += 2;
            }

            PlayerData.instance.gold += reward; // 更新玩家数据中的金币
            this.goldLabel.string = `金币: ${PlayerData.instance.gold}`;

            console.log(`关卡过关！获得金币: ${reward}, 总金币: ${PlayerData.instance.gold}`);
            
            // 2. 场景跳转 (请确保这里的字符串和你的场景文件名完全一致！)
            // 区分大小写！如果是 ShopScene.scene，这里必须写 "ShopScene"
            director.loadScene("ShopScene", (err) => {
                if (err) console.error("加载商店场景失败:", err);
            });
            // 实际开发中这里可以弹出“结算弹窗”
            // alert(`胜利！获得金币: ${reward}\n点击确定进入下一关`);
            
            // 逻辑进入下一关
            // this.targetScore += 50; // 难度递增
            // this.resetGameStatus();

            const pd = PlayerData.instance;
            if(pd.currentStage < 3) {
                pd.currentStage += 1; // 进入下一层
                // 普通关过关后，你可以选择：直接下一关，或者每关都进商店
                // 建议：1-1, 1-2 赢了直接下一关，1-3 赢了进商店并进入 2-1
                if (pd.currentStage === 3) {
                    // 进入 Boss 关前可以不去商店，增加难度，或者每关都去。
                    // 我们按你的要求，赢了就进商店。
                }

            } else {
                pd.currentLevel++;
                pd.currentStage = 1;
            }

            if (pd.currentLevel > 9) {
                alert("通关全军！大汉江山已定！");
                
                // 通关后解锁随机一个新武将
                this.unlockNewGeneralAfterVictory();
                
                director.loadScene("SelectScene"); // 回到开头
                return;
            }
        } else {
            alert("游戏结束：出牌次数耗尽，未能达成目标。");
            // 可以在此重置整个游戏或回到主界面
        }
    }

    private handleCardEffect(effect: CardEffect) {
        switch (effect) {
            case CardEffect.WuZhong:
                console.log("触发：无中生有！额外抽2张牌");
                this.refillHand(2);
                break;
            case CardEffect.Tao:
                console.log("触发：桃！恢复生命值（如果有的话）");
                break;
            // 其他效果...
        }
    }

    private updateScoreUI() {
        this.scoreLabel.string = `分数: ${this.currentScore} / 目标: ${this.targetScore}`;
    }

    public onDiscardButtonClick() {
        if (this.discardSlots <= 0 || this.selectedCards.length === 0) return;

        this.discardSlots--;
        const count = this.selectedCards.length;

        // 从布局管理器中移除卡牌（会自动销毁）
        if (this.handCardLayout) {
            this.selectedCards.forEach(card => {
                this.handCardLayout.removeCard(card.node, true);
            });
        }

        this.selectedCards = [];

        this.scheduleOnce(() => {
            this.refillHand(count);
            this.updateLimitUI();
        }, 0.1);

        console.log(`弃牌：${count}张`);
    }

    // 每当卡牌点击状态改变时调用
   private updateHandPreview() {
        // 1. 如果没选牌，清空显示
        if (this.selectedCards.length === 0) {
            this.handTypeNameLabel.string = "未选中";
            this.baseChipsLabel.string = "底分: 0";
            this.baseMultLabel.string = "倍率: 0";
            return;
        }

        // 2. 获取当前选中的卡牌模型
        const cardModels = this.selectedCards.map(v => v.getModel());

        // 3. 调用评估器（传入当前武将以计算技能加成）
        const result = HandEvaluator.evaluate(cardModels, GeneralManager.instance.currentGeneral);

        // 4. 获取 PlayerData 里的等级加成（这就是验证升级是否有效的地方）
        const levelBonus = PlayerData.instance.handLevels[result.type] || { chips: 0, mult: 0 };

        // 5. 更新 UI 显示
        this.handTypeNameLabel.string = `当前牌型: ${result.type}`;
        
        // 显示格式：基础 + 等级加成
        // 假设配置里的底分是 config.chips
        const config = HAND_CONFIG[result.type];
        this.baseChipsLabel.string = `底分: ${config.chips}`;
        this.baseMultLabel.string = `倍率: ${config.mult}`;
        
        // this.baseChipsLabel.string = `底分: ${config.chips} (+${levelBonus.chips})`;
        // this.baseMultLabel.string = `倍率: x${config.mult} (+${levelBonus.mult})`;

        // 也可以直接显示最终结果，看个人喜好
        // this.baseChipsLabel.string = `总底分: ${result.totalChips}`;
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
            // 随机解锁一个
            const randomIndex = Math.floor(Math.random() * lockedGenerals.length);
            const newGeneral = lockedGenerals[randomIndex];
            PlayerData.instance.unlockGeneral(newGeneral.id);
            alert(`恭喜解锁新武将: ${newGeneral.name}！`);
        } else {
            alert("恭喜通关！所有武将已解锁！");
        }
    }

}