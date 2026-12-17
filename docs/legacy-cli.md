# 兼容模式：Product Dev 1.0 工作流

在 Codex 对话里走完 PRD、低保真、高保真、开发、测试和验收。用户确认产品，代理组织工作，Node.js 脚本校验版本、执行结果和阶段。一个入口、六条路径，零第三方运行依赖。

## 从 GitHub 安装

需要 Node.js 20+、npm、Git 和 Codex。在希望接入的业务工程根目录运行下面一行。它会安装 CLI、配置全局入口并接入当前工程。

```sh
npm install -g --ignore-scripts git+https://github.com/perchecc/product-dev.git#v1.1.0 && product-dev init --setup
```

如果只想全局安装，最后一步改为 `product-dev setup`。后续切换项目时，在项目根目录执行 `product-dev init`。在新的 Codex 会话里说“用 $product-dev 继续开发”。只需全局安装一次。

## 使用离线安装包

准备 Node.js 20 或更高版本、npm 和可用的 Codex。下载本地安装包，保留文件名。打开终端，进入**要开发的业务项目根目录**，在 macOS 或 Linux 执行下面一行。它安装 CLI、接入 Codex 并初始化当前项目。没有发布到 npm，必须用下载文件的路径。

```sh
npm install -g --offline --ignore-scripts "$HOME/Downloads/product-dev-local-1.1.0.tgz" && product-dev init --setup
```

首次只想全局安装时，把最后一段换成 `product-dev setup`。若全局 npm 目录不可写，改用当前用户有写权限的 Node 环境，或解包到个人目录直接用 Node 调用。无需 sudo。

```sh
mkdir -p "$HOME/.local/share/product-dev-1"
tar -xzf "$HOME/Downloads/product-dev-local-1.1.0.tgz" -C "$HOME/.local/share/product-dev-1"
node "$HOME/.local/share/product-dev-1/package/skills/product-dev/scripts/pd.mjs" init --setup
```

在目标工程新开 Codex 对话，输入“用 $product-dev 帮我给农田管理系统增加批量归档，先确定 PRD”。以后通常直接说“继续这个模块”即可。如果宿主没有自动选择，用 $product-dev 显式指定。仅执行初始化不会自动替你构造项目需求或启动模型。

## 你会看到什么

- 新产品会依次在 PRD、低保真、高保真和交付时请求确认。回复“确认”表示批准当前展示版本。修改后旧确认失效。用户无须手工执行 approve。
- 新工程可以直接提需求，代理会尝试自动接入。需要手动接入时只运行 `product-dev init`。已有项目先复用工程约定，不迁移组件库，不补齐全部历史文档。
- 需求调整时说“原型的归档入口移到列表工具栏”。缺陷直接说“修复分页筛选丢失，先复现”。演示产物见 [PRD](../examples/bulk-field-archive/prd.md) 和 [规格](../examples/bulk-field-archive/spec.md)。
- 核对进度用 `product-dev status`，看偏好和工具线索用 `product-dev doctor`，看已登记的测试、审批与证据用 `product-dev trace`。命令输出 JSON，错误返回非零状态。
- 项目接入后建议把项目规则、配置、规格、状态、测试与必要回执纳入自己的版本控制。不要提交凭据、临时日志、备份和真实生产数据。

## 走哪条研发路径

| 模式 | 使用范围 | 交付前的起点 |
|---|---|---|
| full | 新产品或核心交互变化 | PRD、低保真、高保真、技术设计、红绿 |
| feature | 无新增交互的业务能力 | PRD、技术设计、红绿 |
| design | 已确认规格下的原型重做 | 低保真、高保真 |
| style | 纯样式调整 | 审查，需实际视觉验证 |
| bug | 可复现的缺陷 | 红绿回归 |
| refactor | 保行为重构 | 技术设计，需回归 |

所有路径都经过 review、check、qa、delivery 和 archive。单工程一次一个活跃变更。并行开发用不同工作树，避免争抢同一状态。新产品相关的非 UI 技术模块可用 feature。模式是代理按风险选择的约束，不会自动理解代码语义。

## 全局与项目隔离

| 位置 | 内容 |
|---|---|
| ~/.agents/skills/product-dev | 全局运行副本，包含可直接用 node 调用的 scripts/pd.mjs |
| CODEX_HOME 或 ~/.codex | 在生效的 AGENTS.md 或 AGENTS.override.md 追加一段有标记的路由 |
| ~/.product-dev | 个人 preferences.json 覆盖项、安装记录和更新备份 |
| 项目根目录 | 在本项目规则末尾追加托管段，保留原指令 |
| .product/config.json | 项目 preferences 覆盖项 |
| .product/state.json | 当前阶段、摘要、验收记录、阻塞和下一步 |
| .product/changes/变更名/ | PRD、规格、原型、设计审查、验收和归档回执 |
| .product/backups/ | 项目原指令、迁移前快照，默认忽略 |

工具选择遵循用户本次意图、项目现状、个人偏好、可用备选。个人覆盖文件示例为 `{"review":"ponytail","design":"pencil"}`。项目覆盖格式为 `{"preferences":{"vue":"element-plus"}}`。配置不会安装工具或自动发起网络请求。Pencil、Ponytail、OpenSpec、DBX 与 Netcatty 由宿主代理在真实可用且已授权时选择。Agents Kit 是参考资源。正式和未知环境默认只读，CLI 不连接数据库或服务器。

## 给维护者的命令说明

完整参数见 `product-dev help`。以下命令供调试，正常使用由 Codex 执行。

1. `start full field-archive` 创建变更。把各阶段证据分别放进变更目录。用 `submit prd 文件1 文件2` 提交。用户明确确认后用 `approve prd 完整摘要` 记入当前版本。二进制原型也可以绑定。文档哪怕只改了格式也会使摘要变化。
2. `link BA-01 规格路径 测试路径` 关联独立测试。先执行 `run red BA-01 EXPECTED_FAILURE -- node --test tests/a.test.mjs`，检查失败来自指定断言。修复后 `run green BA-01 -- node --test tests/a.test.mjs`。命令、规格和测试的摘要必须一致。已有正确行为首次通过时，用 `run baseline BA-01 "已存在的行为及核验依据" -- node --test tests/a.test.mjs` 单列。仅接受红色退出码 1 和至少四字符的匹配标识，确认原因仍需审查。
3. `submit review 审查记录路径` 后用 `run check suite -- npm test` 等登记必要检查。只执行你已审查的命令，不从状态文件自动回放。每条最多 10 分钟、16 MiB 输出，不经 shell 解释。长任务按套件分开。记录命令和输出摘要，详细日志由原测试工具保存。
4. `submit qa 测试报告路径`，`submit delivery 交付摘要路径`，`validate --ready`。用户接受后以对应摘要批准 delivery，然后 `validate`、`archive`。回执是验收时的快照，OpenSpec 的正式同步另由代理按项目版本执行。
5. `note "下一项工作"` 记录交接，`block "原因"` 标记阻塞，解决后 `block` 清除。文件缺失先恢复，确需重做时 `rewind 阶段 "原因"` 清除本阶段和下游进度。回退到 test 会重置本轮所有测试关联。归档后用新 slug 开始下一项。
6. `validate` 检查登记的必要步骤与文件，未验收返回非零。首次接入 idle 返回非零是正常现象。检查不包含未登记的业务需求，也不提供身份认证。不要把它作为唯一合并保护。

## 升级、回滚与卸载

- 安装下一版经过核对的本地包后执行 `product-dev update`，用新包刷新全局副本。工具本身不会联网下载。按项目执行 `product-dev migrate`。v1 除版本戳更新外只支持无活跃任务的预览版 format 0 到 1，不认识的结构保留原文并退出。
- `product-dev rollback` 恢复上一份全局运行副本。独立的 npm 命令仍来自当前 npm 包，若需一致回退，重新安装旧版本包。保留个人偏好和业务工程。
- `product-dev uninstall` 移除全局入口及其托管路由，旧副本移到个人备份区。再用 `npm uninstall -g product-dev-local` 卸载 CLI。项目级规则和业务产物会一直保留，需要脱离管理时只移除项目规则中 product-dev 标记间的段落。
- 发生异常中断时查看遗留 .pd-lock 中的进程号，仅在确认没有写操作后移走锁文件。规则备份在个人或项目备份区。工作目录应为可信的真实路径。检测到同名外来 Skill、符号链接或本地改动会拒绝覆盖。

## 在本仓库执行验证

```sh
npm run check
npm test
```

[体系规格](../PRODUCT_DEV_SPEC.md) · [实测报告](../REPORT.md) · [版本记录](../CHANGELOG.md)
