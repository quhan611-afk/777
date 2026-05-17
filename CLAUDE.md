# 小丑牌 Web

扑克牌型游戏，Vue 3 前端实现，支持桌面端和移动端适配。

## 目录约定

- `app/` — Vue 3 + Vite 游戏项目（V2.0.0），当前主版本
- `legacy/index.html` — 旧版单文件游戏（V1.0.0），已废弃保留参考
- `legacy/test_engine.js` — 旧版核心逻辑单元测试
- `docs/PRD.html` / `docs/DESIGN.html` — 需求和设计文档
- `docs/QA_REPORT.md` — QA 验收报告
- `.claude/agents/` — AI 协作角色 prompt 定义
- `.claude/slash/` — 自定义 slash 命令 prompt 定义

## 常用命令

```bash
# 本地开发
cd app && npm run dev

# 生产构建
cd app && npm run build

# 运行旧版测试
node legacy/test_engine.js
```

## 注意事项

- 游戏目标分 300，最大出牌 4 次、弃牌 3 次、选牌 5 张、手牌 8 张
- `app/src/composables/useGame.js` 是核心逻辑，修改后需同步验证
