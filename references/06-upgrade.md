# 06 · DSH 升级后的复核

## 为什么必须复核

原语是活的：导出会增删、props 会改名、CSS Module 类名会变、样式安装方式会变。

真实例子（官方升级记录）：

- 0.2.2-rc.2：`staticLinked` 库（含 ui-primitives）的样式不再进入外壳 CSS，改由 renderer 安装；CSS Module 类名从 `_<local>_<hash>` 变成新的哈希格式。抄类名的插件直接失效。
- 0.2.2-rc.2：`rankByName` 从原语移除；依赖它的代码编译/运行失败。
- 0.2.2-alpha.2：`Menu` 的 `getAnchorRect` 换成 `anchorRef` / `anchorPoint`。

所以：**不抄值、不抄类名；升级后按下面顺序复核。**

## 复核步骤

1. **记录版本**：`dsh --version`，写进变更说明。
2. **读目标版本的原语 README**（npm 包 `@deepseek-ai/dsh-client-ui-primitives`，或 GitHub 对应 tag）。重点看：新增/移除导出、props 变化、已知限制。
3. **读已安装主题样式**：`<DSH>/resources/app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/src/styles/*.css`，确认用到的 token 还在、层级没变。
4. **跑静态检查**：`node scripts/check-ui.mjs`。
5. **重开 gallery**：浅色/深色/键盘/禁用/加载，重点看这次版本相关的控件。
6. **更新本 skill 的基线**：`README.md` 的“版本基线”、`references/01-primitives.md` 的 props、`references/07-catalog.md` 的导出清单与数量，必要时 `02-tokens` / `03-geometry`。
7. **写变更说明**：哪些控件受影响、验过什么、没验什么。

## 平台模块基座（0.2.3-alpha.2 起）

插件能直接 `require` 原语，是因为外壳把四个 Client 包注册进冻结的模块表（`packages/client/web/src/platform.ts` 的 `PLATFORM_MODULES`）：`dsh-client-store`、`dsh-client-ui-slots`、`dsh-client-ui-primitives`、`dsh-client-ui-dockkit`。0.2.3-alpha.2 起 `ui-primitives` / `ui-slots` / `ui-dockkit` 改为 `immediately: true` 的动态插件，先于其他插件注册；任何 bundle 都可以从模块表取它们的导出，不需要在 `dsh.client.external` 声明。

注意：官方 `dsh-doc` 的 `references/practices.md` 仍写着“不要 `require` 原语，复制标记与样式自己写”。这与同版本的平台模块表、`ui-primitives/README.zh.md`（“本包是控件唯一可以共享的地方”）以及 2026-11-27 的提交 `6480899`（“any bundle can require their exports”）冲突；以模块表与 README 为准，那句话是平台决策之前的旧表述。

升级时要确认三件事：

1. `packages/client/web/src/platform.ts` 的 `PLATFORM_MODULES` 仍包含 `@deepseek-ai/dsh-client-ui-primitives`。
2. 运行时 `Object.keys(require('@deepseek-ai/dsh-client-ui-primitives'))` 能拿到用到的导出。
3. 如果它被移出模块表（或目标宿主较老）：按官方 `practices.md` 的退路，把用到的原语源码（`src/*.tsx` + `*.module.css`）拷进插件、改前缀、只保留 `--dsw-*`；不要另画一套“看起来像”的控件。

## 兼容策略

- 插件面向哪个 DSH 版本，就在 `package.json` / README 写明；不要声称兼容所有版本。
- 只用公开导出与 README 记录的 props；未文档化的内部字段不保证。
- 原语缺失的 API：先查是否有替代（例如 `anchorRef` 替代 `getAnchorRect`），不要自己实现同名补丁。
- 目标宿主较老、没有某组件：用已有原语组合，或明确要求升级宿主；确实要兼容旧宿主时，按官方路线 vendoring 原语源码（改前缀、只留 `--dsw-*`），不要引入随手自绘的副本。

## 版本来源

- 已安装桌面版：`<安装目录>/resources/app.asar/dsh/package.json`（本机核对为 0.2.3-alpha.2）。
- npm：`npm view @deepseek-ai/dsh-client-ui-primitives dist-tags`。
- 源码：`github.com/deepseek-ai/deepseek-harness`，按 tag 对照。

## 本 skill 的维护

每次复核后：

- 更新 `README.md` 基线；
- 在 `references/01-primitives.md` 顶部标注核对版本；
- 若官方规则变化（新 token 层、新材质），同步 `02-tokens.md`；
- 把新踩坑补进 `05-review.md`。
