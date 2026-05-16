# 小丑牌 Web

基于 HTML/CSS/JS 的 Balatro 风格扑克牌型游戏，单文件运行，无需构建工具。

## 玩法简介

- 每局从 52 张洗好的扑克牌中发 8 张到手牌
- 点击选择最多 5 张牌，打出组合牌型（同花、顺子、葫芦等 10 种）赚取分数
- 也可弃牌换牌（每局限 3 次弃牌、4 次出牌）
- 累计达到 300 分即获胜，出牌次数耗尽未达标则失败
- 操作栏会实时提示当前选牌的最优牌型和预估得分

## 快速开始

直接用浏览器打开 `index.html` 即可开始游戏，无需安装任何依赖。

```bash
open index.html
```

## 运行测试

需要 Node.js 环境：

```bash
node test_engine.js
```

## 项目结构

```
├── index.html        # 游戏主文件（HTML + CSS + JS）
├── test_engine.js    # 核心逻辑单元测试（44 项）
├── PRD.html          # 产品需求文档
├── DESIGN.html       # 视觉设计规范
├── QA_REPORT.md      # 验收测试报告
├── agents/           # AI 协作角色定义
└── slash/            # Slash 命令定义
```
