# 三国杀版小丑牌 - 游戏功能与代码映射完整文档

## 一、游戏整体架构

你的游戏是一个类似「小丑牌(Balatro)」的DBG(牌库构建游戏)，融合了「三国杀」元素。

### 1.1 游戏核心循环

```
选武将(SelectScene) → 主游戏(Main) → 达成目标分数 → 过关 → 商店(ShopScene) → 下一关 → ... → 通关
```

### 1.2 场景与切换关系

| 源场景 | 目标场景 | 触发条件 | 代码位置 |
|--------|----------|----------|----------|
| SelectScene | Main | 选择武将后 | `SelectSceneManager.ts:35` |
| Main | ShopScene | 关卡通关 | `GameController.ts:298` |
| ShopScene | Main | 离开商店 | `ShopManager.ts:167` |
| Main | SelectScene | 通关全部9关 | `GameController.ts:325` |

---

## 二、功能模块详细对照表

### 2.1 选择武将场景 (SelectScene)

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **武将选择按钮** | 点击选择刘备/关羽/曹操 | `SelectSceneManager.ts` | `onSelectLiuBei()` (行11), `onSelectGuanYu()` (行16), `onSelectCaoCao()` (行21) |
| **武将数据加载** | 加载武将配置数据 | `GeneralConfig.ts` | `GENERAL_LIST` (行23-53) |
| **玩家数据初始化** | 初始化金币、关卡等 | `SelectSceneManager.ts` | `select()` 方法 (行25-36) |
| **武将管理器** | 记录当前选中的武将 | `GeneralManager.ts` | `selectGeneral()` (行15), `currentGeneral` (行13) |

### 2.2 主游戏场景 (Main)

#### 2.2.1 游戏初始化

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **游戏开始** | 初始化游戏状态 | `GameController.ts` | `start()` (行67-77) |
| **重置游戏状态** | 重置分数、次数等 | `GameController.ts` | `resetGameStatus()` (行79-86) |
| **加载关卡数据** | 设置目标分数、Boss信息 | `GameController.ts` | `startGame()` (行93-110) |
| **初始化牌堆** | 生成52张牌 | `DeckModel.ts` | `initDeck()` (行21-45) |
| **发初始手牌** | 首次发牌给玩家 | `GameController.ts` | `drawInitialHand()` (行113-115) |

#### 2.2.2 卡牌与手牌管理

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **卡牌模型** | 卡牌数据结构(花色/点数/类型/效果) | `CardModel.ts` | 类定义 (行29-50) |
| **卡牌视图** | 卡牌UI显示与交互 | `CardView.ts` | `init()` (行27), `toggleSelect()` (行43) |
| **卡牌预制体** | 卡牌可视化组件 | `Card.prefab` | - |
| **补牌功能** | 打出/弃置后补充手牌 | `GameController.ts` | `refillHand()` (行118-135) |
| **洗牌算法** | Fisher-Yates洗牌 | `DeckModel.ts` | `shuffle()` (行48-53) |
| **抽牌功能** | 从牌堆顶部抽牌 | `DeckModel.ts` | `drawCards()` (行56-65) |
| **牌堆数量显示** | 显示剩余牌数 | `GameController.ts` | `updateDeckUI()` (行138-140) |

#### 2.2.3 出牌与弃牌

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **出牌按钮** | 打出选中卡牌 | `GameController.ts` | `onPlayButtonClick()` (行166-275) |
| **弃牌按钮** | 弃置选中卡牌 | `GameController.ts` | `onDiscardButtonClick()` (行351-367) |
| **卡牌点击选择** | 选中/取消选中卡牌 | `GameController.ts` | `onCardClicked()` (行145-163) |
| **出牌次数限制** | 限制可出牌次数 | `GameController.ts` | `playSlots` (行62), `updateLimitUI()` (行88-91) |
| **弃牌次数限制** | 限制可弃牌次数 | `GameController.ts` | `discardSlots` (行63), `updateLimitUI()` (行88-91) |

#### 2.2.4 计分系统

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **手牌评估** | 判断牌型、计算分数 | `HandEvaluator.ts` | `evaluate()` (行15-37) |
| **牌型检测** | 检测对子/三条/万箭等 | `HandEvaluator.ts` | `detectType()` (行77-110) |
| **分数计算** | 底分×倍率 | `HandEvaluator.ts` | `buildResult()` (行39-74) |
| **预览功能** | 选中卡牌后显示预估分数 | `GameController.ts` | `updateHandPreview()` (行370-399) |
| **牌型配置** | 各牌型基础分和倍率 | `GameEnums.ts` | `HAND_CONFIG` (行64-71) |
| **技能加成计算** | 武将技能对分数的影响 | `HandEvaluator.ts` | `buildResult()` 中的技能判断 (行54-66) |

#### 2.2.5 胜负判定

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **检查游戏状态** | 判断是否过关/失败 | `GameController.ts` | `checkGameStatus()` (行277-285) |
| **关卡结算** | 过关/失败处理 | `GameController.ts` | `settleLevel()` (行287-332) |
| **目标分数计算** | 根据关卡计算目标分 | `PlayerData.ts` | `getTargetScore()` (行52-56) |
| **金币奖励** | 过关获得金币 | `GameController.ts` | `settleLevel()` 行289-294 |

#### 2.2.6 Boss系统

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **Boss关卡判断** | 判断当前是否Boss关 | `PlayerData.ts` | `isBossStage()` (行47-49) |
| **Boss减益描述** | 获取Boss技能描述 | `BossManager.ts` | `getBossDebuffDescription()` (行9-17) |
| **应用Boss减益** | 对卡牌施加减益效果 | `BossManager.ts` | `applyDebuff()` (行20-40) |
| **Boss效果-董卓** | 杀的基础点数归零 | `BossManager.ts` | `applyDebuff()` 行30-38 |
| **Boss效果-吕布** | 无法打出对子(待实现) | `BossManager.ts` | TODO |

### 2.3 商店场景 (ShopScene)

| 功能点 | 说明 | 代码文件 | 关键方法/行号 |
|--------|------|----------|---------------|
| **商店初始化** | 生成商品、金币显示 | `ShopManager.ts` | `start()` (行26-30) |
| **生成商品** | 生成单卡和卡包 | `ShopManager.ts` | `generateShopContent()` (行39-52) |
| **创建商品项** | 实例化商品预制体 | `ShopManager.ts` | `createShopItem()` (行57-64) |
| **购买单卡** | 购买帝王卡 | `ShopManager.ts` | `handlePurchase()` (行129-137) |
| **购买卡包** | 购买卡包 | `ShopManager.ts` | `onBuyPack()` (行69-80) |
| **开包界面** | 卡包选择界面 | `ShopManager.ts` | `openPack()` (行85-103) |
| **选择卡牌** | 开包时选择卡牌 | `ShopManager.ts` | `onPackCardSelected()` (行108-124) |
| **应用道具体验** | 使用购买的道具 | `ShopManager.ts` | `applyItemEffect()` (行160-164) |
| **离开商店** | 返回主游戏 | `ShopManager.ts` | `onLeaveShop()` (行166-168) |
| **商品视图** | 商品显示与购买按钮 | `ShopItemView.ts` | `init()` (行16), `onBuyClicked()` (行37) |
| **金币不足处理** | 按钮置灰 | `ShopItemView.ts` | `updateBuyButtonState()` (行32) |

---

## 三、数据配置对照表

### 3.1 枚举定义 (`GameEnums.ts`)

| 枚举名 | 作用 | 行号 |
|--------|------|------|
| `CardSuit` | 花色(黑桃/红桃/梅花/方块) | 行2-7 |
| `CardRank` | 点数(2-14,含J/Q/K/A) | 行10-13 |
| `CardType` | 牌类型(基础/锦囊/装备) | 行15-19 |
| `CardEffect` | 卡牌效果(杀/闪/桃等) | 行22-43 |
| `HandType` | 牌型(单牌/对子/三条等) | 行46-55 |
| `HAND_CONFIG` | 牌型基础配置 | 行64-71 |

### 3.2 武将配置 (`GeneralConfig.ts`)

| 字段 | 说明 | 行号 |
|------|------|------|
| `GeneralData` | 武将数据结构 | 行12-21 |
| `GENERAL_LIST` | 武将列表数据 | 行23-53 |
| **刘备** | 初始金币15, 弃牌次数+1 | 行24-33 |
| **关羽** | 初始金币10, 杀+5点 | 行35-43 |
| **曹操** | 初始金币20, 战斗金币+2(TODO) | 行45-53 |

### 3.3 救援卡配置 (`RescueCardConfig.ts`)

| 字段 | 说明 | 行号 |
|------|------|------|
| `RescueCardId` | 帝王卡ID枚举 | 行4-8 |
| `RescueCardData` | 帝王卡数据结构 | 行10-16 |
| `RESCUE_CARDS` | 帝王卡数据 | 行18-41 |
| **秦始皇** | 对子倍率+4 | 行20-26 |
| **汉武帝** | 出杀+2金币(TODO) | 行27-33 |
| **唐太宗** | 手牌上限+1(TODO) | 行34-40 |

### 3.4 道具配置 (`ItemConfig.ts`)

| 字段 | 说明 | 行号 |
|------|------|------|
| `ItemType` | 道具类型(天时/锦囊) | 行4-7 |
| `ItemData` | 道具数据结构 | 行10-18 |
| `ITEM_LIST` | 道具列表 | 行21-49 |
| `PackType` | 卡包类型 | 行52-55 |
| `PackData` | 卡包数据结构 | 行58-65 |
| `PACK_LIST` | 卡包列表 | 行68-71 |

---

## 四、玩家数据中心 (`PlayerData.ts`)

### 关键数据

| 数据名 | 说明 | 默认值 | 行号 |
|--------|------|--------|------|
| `gold` | 金币余额 | 20 | 行16 |
| `ownedRescueCards` | 拥有的帝王卡 | [] | 行17 |
| `currentLevel` | 当前关卡(1-9) | 1 | 行19 |
| `currentStage` | 当前阶段(1-3) | 1 | 行20 |
| `handLevels` | 各牌型额外加成 | {} | 行23 |

### 关键方法

| 方法名 | 功能 | 行号 |
|--------|------|------|
| `init()` | 初始化玩家数据 | 行26-31 |
| `addCard()` | 添加救援卡 | 行39-45 |
| `isBossStage()` | 判断是否Boss关 | 行47-49 |
| `getTargetScore()` | 获取目标分数 | 行52-56 |
| `initHandLevels()` | 初始化牌型等级 | 行58-63 |
| `upgradeHand()` | 升级牌型 | 行66-77 |

---

## 五、修改功能快速查找指南

### Q: 如何添加新武将？
1. **添加武将数据** → `GeneralConfig.ts` 的 `GENERAL_LIST` 数组中添加新对象
2. **实现技能逻辑** → `HandEvaluator.ts` 的 `buildResult()` 方法中添加技能判断

### Q: 如何添加新卡牌？
1. **普通牌/锦囊牌** → `DeckModel.ts` 的 `initDeck()` 方法
2. **帝王卡** → `RescueCardConfig.ts` 的 `RESCUE_CARDS` 对象
3. **道具** → `ItemConfig.ts` 的 `ITEM_LIST` 数组

### Q: 如何添加新牌型？
1. **定义牌型枚举** → `GameEnums.ts` 的 `HandType` 枚举
2. **配置基础分** → `GameEnums.ts` 的 `HAND_CONFIG` 对象
3. **实现检测逻辑** → `HandEvaluator.ts` 的 `detectType()` 方法

### Q: 如何修改过关条件？
1. **目标分数计算** → `PlayerData.ts` 的 `getTargetScore()` 方法
2. **检查逻辑** → `GameController.ts` 的 `checkGameStatus()` 方法

### Q: 如何修改商店商品？
1. **帝王卡** → `RescueCardConfig.ts`
2. **道具/卡包** → `ItemConfig.ts`
3. **商品数量** → `ShopManager.ts` 的 `generateShopContent()` 方法中的 `slice(0, 2)`

### Q: 如何添加新Boss效果？
1. **Boss效果描述** → `BossManager.ts` 的 `getBossDebuffDescription()` 方法
2. **Boss减益逻辑** → `BossManager.ts` 的 `applyDebuff()` 方法

---

## 六、文件依赖关系图

```
                            ┌──────────────────┐
                            │    GameEnums.ts  │ (枚举定义)
                            └────────┬─────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                      │
              ▼                      ▼                      ▼
     ┌────────────────┐    ┌─────────────────┐    ┌────────────────┐
     │  CardModel.ts  │    │GeneralConfig.ts │    │RescueCardConfig│
     └───────┬────────┘    └─────────────────┘    └────────────────┘
             │                         │
             ▼                         ▼
    ┌──────────────────┐       ┌─────────────────┐
    │   DeckModel.ts  │       │GeneralManager.ts │
    └────────┬────────┘       └────────┬────────┘
             │                          │
             ▼                          ▼
    ┌──────────────────┐       ┌─────────────────┐
    │   CardView.ts   │       │  PlayerData.ts  │
    └────────┬────────┘       └────────┬────────┘
             │                          │
             └──────────┬────────────────┘
                        │
                        ▼
             ┌────────────────────┐
             │GameController.ts  │ ← 核心游戏控制器
             └─────────┬──────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   ┌──────────┐  ┌──────────┐  ┌────────────┐
   │ HandEvalua│  │BossManager│  │ShopManager │
   │   tor.ts │  │           │  │            │
   └──────────┘  └──────────┘  └────────────┘
                       │              │
                       ▼              ▼
                ┌──────────┐   ┌──────────────┐
                │BossManager│   │ShopItemView  │
                └──────────┘   └──────────────┘
```

---

## 七、场景与预制体对照表

| 场景 | 场景文件 | 关联预制体 | 管理脚本 |
|------|----------|------------|----------|
| 选择武将 | `SelectScene.scene` | - | `SelectSceneManager.ts` |
| 主游戏 | `Main.scene` | `Card.prefab` | `GameController.ts`, `CardView.ts` |
| 商店 | `ShopScene.scene` | `ShopItem.prefab` | `ShopManager.ts`, `ShopItemView.ts` |

---

## 八、待完善功能清单

根据当前代码分析，以下功能还未完成：

| 序号 | 功能 | 涉及文件 | 说明 |
|------|------|----------|------|
| 1 | 道具使用系统 | `ItemConfig.ts`, `PlayerData.ts` | 购买后未实际使用 |
| 2 | 遗愿系统 | - | 类似小丑牌的星球/Tarot卡 |
| 3 | 曹操技能-金币加成 | `HandEvaluator.ts` | 战斗结算+2金币 |
| 4 | 吕布Boss效果 | `BossManager.ts` | 无法打出对子 |
| 5 | 唐太宗技能-手牌上限 | `GameController.ts` | 手牌上限+1 |
| 6 | 汉武帝技能-出杀金币 | `GameController.ts` | 出杀额外+2金币 |
| 7 | 更多武将 | `GeneralConfig.ts` | 诸葛亮、周瑜等 |
| 8 | 将领详情界面 | - | 显示武将详细信息 |
| 9 | 武将预览标签 | - | 选择武将时的预览 |

---

## 九、代码行数统计

| 文件 | 行数 | 主要功能 |
|------|------|----------|
| `GameController.ts` | ~400 | 核心游戏逻辑 |
| `HandEvaluator.ts` | ~111 | 手牌评估 |
| `PlayerData.ts` | ~78 | 玩家数据 |
| `DeckModel.ts` | ~71 | 牌堆管理 |
| `CardModel.ts` | ~51 | 卡牌数据 |
| `ShopManager.ts` | ~169 | 商店系统 |
| `GeneralConfig.ts` | ~55 | 武将配置 |
| `RescueCardConfig.ts` | ~41 | 帝王卡配置 |
| `ItemConfig.ts` | ~71 | 道具配置 |
| `GameEnums.ts` | ~72 | 枚举定义 |
| `BossManager.ts` | ~43 | Boss系统 |
| `CardView.ts` | ~95 | 卡牌视图 |
| `ShopItemView.ts` | ~44 | 商品视图 |
| `SelectSceneManager.ts` | ~38 | 选择场景 |
| `GeneralManager.ts` | ~18 | 武将管理 |

---

*文档生成时间: 2026-03-11*
