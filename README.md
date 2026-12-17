# Product Dev 1.1

**Skills First，CLI Optional。** 用自然语言做规格驱动研发。AI 按影响范围决定要读什么、写什么和验证什么；你只确认关键产品决策。

## 安装到 Codex

在目标项目根目录装整套 Skills（不装 Product Dev CLI、不初始化 `.product`）：

```sh
npx skills@1.7.6 add https://github.com/perchecc/product-dev/tree/v1.1.0 --agent codex --skill '*'
```

只装一个独立 Skill，例如 Handoff：

```sh
npx skills@1.7.6 add https://github.com/perchecc/product-dev/tree/v1.1.0 --agent codex --skill handoff
```

上面是 Node/npm 安装器；安装后运行 Skills 不依赖 Node 或 Product Dev CLI。也可以用宿主自带的 Skills 安装功能，或从 [GitHub Release](https://github.com/perchecc/product-dev/releases/tag/v1.1.0) 解压源码，将所需的整个 Skill 目录复制到宿主的 Skills 目录。在新 Codex 会话输入「用 $product-dev 修复这个问题，先复现」或「用 $handoff 查一下做到哪了，别改文件」。

## 用法

| 你说 | AI 做 |
| --- | --- |
| 解释这里为什么有两层缓存 | 只读定位，不初始化、不写交接 |
| 修复筛选后页码不重置 | 复现，先测后改，验证回归；不补 PRD 和原型 |
| 新做审批工作台 | PRD → 低保真 → 高保真逐项确认；契约、实现、测试和验收按依赖推进 |
| 继续上次的任务 | 先核对真实分支、文件和测试，再恢复；上游决策改动只重做受影响部分 |

十个独立入口：`product-dev`、`prd`、`domain-modeling`、`prototype`、`architecture`、`spec`、`tdd`、`code-review`、`qa`、`handoff`。独立使用不要求装齐。OpenSpec、Pencil、Ponytail 等均为优先选项，不是依赖。

新项目沿用现有规则、规格、契约和测试，只有持续研发确需恢复才留下简短记录。复杂交付仍需要实际测试与审查及必要产品确认；Skill 是给代理的工作指引，不是权限或执行沙箱。

## 已有 1.0 项目和可选 CLI

保持现有 `.product` 资产和审批，不重置、不自动迁移。正在执行的 1.0 变更沿用原工作流；空闲或已归档的项目可以直接使用 1.1 Skills。不要让标准 Skills 安装器覆盖同位置的受管 1.0 全局副本。可继续保留已装 CLI，或按 [兼容指南](docs/legacy-cli.md) 升级受管副本；安装失败不会要求卸载现有资产。

仅需 CLI 时可从 GitHub 安装（Node 20+，未发布到 npm 注册表）：

```sh
npm install -g --ignore-scripts git+https://github.com/perchecc/product-dev.git#v1.1.0
```

无需初始化即可执行 `product-dev evidence snapshot FILE...` 和 `product-dev evidence verify DIGEST FILE...`，用来发现指定证据文件漂移。验证文件摘要不代表测试运行成功或用户已确认。

[架构和验收范围](docs/v1.1-design.md) · [验收记录](docs/v1.1-validation.md) · [版本变更](CHANGELOG.md)
