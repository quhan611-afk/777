# 小丑牌 Web

单文件扑克牌型游戏，纯前端实现，无框架依赖。

## 目录约定

- `index.html` — 游戏主体，包含全部 HTML 结构、CSS 样式和 JS 游戏逻辑（V1.0.0）
- `test_engine.js` — 从 index.html 提取的核心逻辑副本，用于 Node.js 环境跑单元测试
- `PRD.html` / `DESIGN.html` — 需求和设计文档
- `QA_REPORT.md` — QA 验收报告
- `agents/` — AI 协作角色 prompt 定义（产品经理、设计师、全栈工程师、QA）
- `slash/` — 自定义 slash 命令 prompt 定义

## 常用命令

```bash
# 本地运行游戏
open index.html

# 运行测试
node test_engine.js
```

## 注意事项

- 修改 `index.html` 中的游戏逻辑后，需同步更新 `test_engine.js` 中对应的核心函数以保持一致
- 游戏目标分 300，最大出牌 4 次、弃牌 3 次、选牌 5 张、手牌 8 张
