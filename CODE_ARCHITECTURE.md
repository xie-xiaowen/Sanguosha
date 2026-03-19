# 三国杀 - 暗黑降临 项目架构文档

## 项目概述

本项目是基于 Cocos Creator 3.8.5 开发的三国杀肉鸽游戏（类 Balatro 小丑牌玩法），融合了三国杀经典卡牌元素与 Roguelike 构筑机制。

## 目录结构

```
Sanguosha/
├── assets/
│   ├── Scenes/               # 游戏场景
│   │   ├── Main.scene        # 主游戏场景
│   │   ├── SelectScene.scene # 武将选择场景
│   │   └── ShopScene.scene   # 商店场景
│   │
│   ├── Scripts/              # 核心代码
│   │   ├── Config/          # 配置数据
│   │   ├── Controllers/     # 控制器
│   │   ├── Core/            # 核心逻辑
│   │   ├── Models/          # 数据模型
│   │   └── Views/           # 视图组件
│   │
│   ├── Prefabs/             # 预制体
│   └── Textures/            # 纹理资源
│
├── settings/                # 项目配置
└── package.json             # 项目信息
```

## 模块详解

### 1. 配置层 (Config)

#### `GameEnums.ts` - 游戏枚举定义
- `CardSuit` - 花色枚举（黑桃、红桃、梅花、方块）
- `CardRank` - 点数枚举（2-10, J, Q, K, A）
- `CardType` - 卡牌类型（基础牌、锦囊牌、装备牌）
- `CardEffect` - 卡牌效果枚举（杀、闪、桃、酒等）
- `HandType` - 牌型枚举（单兵作战、攻守兼备、万箭齐发等）
- `HAND_CONFIG` - 牌型基础配置（底分、倍率）

#### `CardConfig.ts` - 卡牌配置表
- 定义所有卡牌的静态配置（名称、效果、数量、价格等）
- 包含基础牌（杀、闪、桃、酒）和锦囊牌（无中生有、南蛮入侵等）

#### `GeneralConfig.ts` - 武将配置
- `GeneralFaction` - 阵营枚举（魏、蜀、吴、群）
- `GeneralRarity` - 稀有度（N、R、SR、SSR）
- `GENERAL_LIST` - 武将数据列表（刘备、关羽、曹操）

#### `RescueCardConfig.ts` - 救援卡（帝王卡）配置
- `RescueCardId` - 救援卡ID（秦始皇、汉武帝、唐太宗）
- `RESCUE_CARDS` - 救援卡数据

#### `ItemConfig.ts` - 道具配置
- `ItemType` - 道具类型（天时/永久加成、锦囊/消耗品）
- `ITEM_LIST` - 道具列表
- `PackType` / `PACK_LIST` - 卡包系统

---

### 2. 数据层 (Models)

#### `CardModel.ts` - 卡牌数据模型
```typescript
class CardModel {
    suit: CardSuit;          // 花色
    rank: CardRank;          // 点数
    type: CardType;          // 牌类型
    effect: CardEffect;      // 牌效果
    cardName: string;        // 显示名称
    tempScoreMod: number;    // 临时分数修改器
}
```

#### `DeckModel.ts` - 牌组管理
- `initDeck()` - 使用配置表初始化牌组
- `shuffle()` - Fisher-Yates 洗牌算法
- `drawCards(count)` - 抽牌功能
- `getRemainingCount()` - 剩余牌量

---

### 3. 核心逻辑层 (Core)

#### `HandEvaluator.ts` - 手牌评估器（核心计分系统）
- `evaluate()` - 评估选中卡牌，返回牌型、底分、倍率
- `detectType()` - 牌型检测算法
- `buildResult()` - 构建评估结果，包含武将技能加成

**计分公式**：
```
最终得分 = (底分 + 卡牌点数) × 倍率
```

#### `PlayerData.ts` - 玩家数据管理（单例）
- 金币管理
- 已解锁武将列表
- 救援卡持有（最多5张）
- 关卡进度（1-9层，每层3阶段）
- 牌型等级加成
- 本地存储存档

#### `GeneralManager.ts` - 武将系统管理（单例）
- 当前选中武将
- 武将筛选（阵营、稀有度）
- 获取所有武将列表

#### `BossManager.ts` - Boss 系统
- `getBossDebuffDescription()` - 获取当前关卡 Debuff 描述
- `applyDebuff()` - 应用 Boss 特殊规则（如董卓：杀无分）

---

### 4. 控制器层 (Controllers)

#### `GameController.ts` - 主游戏控制器
**主要功能**：
- 卡牌抽牌与布局管理
- 出牌/弃牌逻辑
- 分数计算与目标判定
- 牌型预览
- 关卡结算与商店跳转

**核心方法**：
- `start()` - 初始化游戏
- `drawInitialHand()` - 初始发牌
- `refillHand(count)` - 补牌
- `onPlayButtonClick()` - 出牌按钮事件
- `onDiscardButtonClick()` - 弃牌按钮事件
- `updateHandPreview()` - 实时预览牌型
- `settleLevel(win)` - 关卡结算

#### `SelectSceneManager.ts` - 武将选择场景控制器
- 加载已解锁武将
- 创建武将卡片列表
- 详情面板展示
- 开始游戏跳转

#### `ShopManager.ts` - 商店系统控制器
- 商品生成（单卡 + 卡包）
- 购买逻辑
- 开包界面（抽卡选择）
- 道具/救援卡获取

---

### 5. 视图层 (Views)

#### `CardView.ts` - 卡牌视图组件
- 显示花色、点数、名称
- 点击事件处理
- 选中状态切换（弹起效果）

#### `HandCardLayout.ts` - 手牌布局管理器（Balatro 风格）
**核心特性**：
- 固定宽度卡槽，自适应容纳任意数量卡牌
- 动态重叠，牌多时自动收紧
- 悬停时推开相邻卡牌
- 选中状态放大效果
- 入场/离场动画

**配置参数**：
- `cardWidth/Height` - 卡牌尺寸
- `slotWidth/Height` - 卡槽尺寸
- `minSpacing/maxSpacing` - 间距范围（支持负数重叠）
- `hoverOffsetY/selectedOffsetY` - 悬停/选中偏移
- `animationDuration` - 动画时长

#### `RescueCardView.ts` - 救援卡视图
- 显示帝王卡名称、描述、图片

#### `RescueCardSlot.ts` - 救援卡卡槽布局
- 类似小丑牌 Joker 卡槽
- 支持动态添加/移除
- 入场动画（依次飞入）
- 自动重叠排列

#### `GeneralSelectItemView.ts` - 武将选择项视图
- 显示武将信息（名称、阵营、稀有度、技能）
- 解锁/未解锁状态处理
- 选中状态高亮

#### `ShopItemView.ts` - 商店商品视图
- 显示商品名称、价格
- 购买按钮状态管理

---

## 游戏流程

```
开始游戏 → 武将选择 → 主游戏(出牌/弃牌) → 达标/次数用尽 
                                    ↓
                              商店场景(购买)
                                    ↓
                              返回主游戏 → ... → 通关
```

## 核心机制

### 1. 牌型系统
| 牌型 | 条件 | 底分 | 倍率 |
|------|------|------|------|
| 单兵作战 | 1张基础牌 | 10 | 2 |
| 锦囊 | 1张锦囊 | 15 | 2 |
| 攻守兼备 | 1杀+1闪 | 60 | 4 |
| 连环双杀 | 2杀 | 100 | 3 |
| 重盾固守 | 2闪 | 40 | 8 |
| 运筹帷幄 | 1杀+1闪+1锦 | 120 | 6 |
| 万箭齐发 | 3杀 | 400 | 8 |
| 不动如山 | 3闪 | 150 | 25 |
| 锦囊妙计 | 3锦囊 | 250 | 6 |
| 一骑当千 | 杀+闪+酒 | 600 | 20 |
| 酒池肉林 | 3酒 | 2000 | 50 |

### 2. 武将技能
- **刘备（仁德）**：初始弃牌次数+1，攻守兼备额外+2倍率
- **关羽（武圣）**：所有"杀"基础底分+5
- **曹操（奸雄）**：战斗结算金币+2

### 3. 救援卡系统
- 最多持有5张
- 秦始皇：攻守兼备倍率+4
- 汉武帝：每出一张杀额外+2金币
- 唐太宗：手牌上限+1

### 4. Boss 系统
- 每层第3阶段为 Boss 关
- 董卓：所有"杀"基础点数归零
- 吕布：无法打出"对子"

---

## 数据流

```
用户操作(点击卡牌)
    ↓
CardView.onClicked() 
    ↓
GameController.onCardClicked()
    ↓
HandEvaluator.evaluate() 
    ↓
返回牌型、底分、倍率
    ↓
GameController 计算最终得分
```

---

## 技术栈

- **引擎**：Cocos Creator 3.8.5
- **语言**：TypeScript
- **渲染**：2D WebGL
- **存储**：localStorage

---

## 后续扩展

1. **新增武将**：在 `GeneralConfig.ts` 添加数据
2. **新增卡牌**：在 `CardConfig.ts` 添加配置
3. **新增救援卡**：在 `RescueCardConfig.ts` 添加
4. **新增道具**：在 `ItemConfig.ts` 添加
5. **新增 Boss**：在 `BossManager.ts` 添加 debuff 逻辑
