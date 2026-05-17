# 小丑牌 Web

Balatro 风格扑克牌型游戏，Vue 3 + Vite 构建，支持自适应缩放。

## 玩法简介

- 每局从 52 张洗好的扑克牌中发 8 张到手牌
- 点击选择最多 5 张牌，打出组合牌型（同花、顺子、葫芦等 10 种）赚取分数
- 也可弃牌换牌（每局限 3 次弃牌、4 次出牌）
- 累计达到 300 分即获胜，出牌次数耗尽未达标则失败
- 操作栏会实时提示当前选牌的最优牌型和预估得分
- 窗口任意缩放，游戏等比适配无黑边

## 快速开始

```bash
cd app
npm install
npm run dev
```

## 生产构建

```bash
cd app
npm run build    # 输出到 app/dist/
```

## 运行旧版测试

```bash
node legacy/test_engine.js
```

## 项目结构

```
├── app/                  # Vue 3 游戏项目（主版本）
│   ├── src/components/   # 7 个 Vue 组件
│   ├── src/composables/  # 核心游戏逻辑
│   └── src/style.css     # 全局样式
├── legacy/               # 旧版单文件游戏（参考）
├── docs/                 # 产品/设计/测试文档
├── .claude/              # AI 协作配置
└── .github/              # CI/CD 配置
```
