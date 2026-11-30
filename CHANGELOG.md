# 更新记录

## 2.1.1 — 2026-11-30

更新组件测试页：模板与本机参考插件同步补充新 API 与缺失的内容渲染器。

- `templates/gallery.js` 增加 `Tooltip` 方位/键帽、`Menu` 的 `search` / `selectedId` / `anchorRef`、`Modal` 的 `backdropBlur`、`InlineEditor`，以及 `TerminalBlock` / `DiffBlock` / `ReadBlock` / `SearchBlock` / `WebBlock` / `DetailDocument` 用例。
- `templates/gallery.css` 增加内容渲染器的宽度容器。
- `references/04-gallery.md` 覆盖矩阵同步新用例。
## 2.1.0 — 2026-11-30

对照 0.2.3-alpha.2 官方文档与源码复核后的修正与补全。

### 修正

- 输入框材质：安装产物的 `Input` 是 0.5px 描边 + layer-1 底、没有阴影；删除“用 `--dsw-elevation-soft`”的错误说法。
- `--dsh-hairline-width` 由 ui-theme 按 DPR 运行时注入到 `documentElement`，不是未定义。
- `--dsw-focus-ring-width` 在 `focus.css` 定义为 2px；只有 `--dsw-focus-ring-color` 需要兜底。
- 补充 `--dsw-mask-blur`、`--dsw-elevation-stroke-color`。

### 新增

- 选择器带键规则、`:has()` 用法限制、相对 `url()` 资源改写、共享滚动条皮肤、`(pointer: coarse)` / `(any-hover: hover)`、字号与行高配对、Desktop 顶栏让位。
- 原语 API：`Menu.anchorRef` / `submenu` / `search` / `selectedIds`、`Tooltip.side/align`、`Modal.backdropBlur`、`Button` outline 的发丝线说明、`Input` 触控字号。
- `06-upgrade.md` 增加“平台模块基座”复核节：0.2.3-alpha.2 起四个 Client 包进入 `PLATFORM_MODULES`，并记录官方 `practices.md` 旧表述与平台决策的冲突。
- `00-official-docs.md` 链接固定到 `dsh-v0.2.3-alpha.2` 标签。
- `SKILL.md` 增加 `whenToUse` 元数据与模块表退路说明。

### 检查器

- 新增规则：菜单材质覆盖、组件滚动条属性、`font-size` 未配 `line-height`、`:has()` 用作匹配。
- 测试补充对应正反例；仓库自检保持 0 error / 0 warning。
- 模板补上缺失的 `line-height`。
## 2.0.0 — 2026-11-30

重写：从「组件开发规范文件夹」收敛为按需加载的 skill + 可执行检查。

### 结构

- 入口 `SKILL.md`：五条硬规则、工作流、选型、高频坑、验收门禁。
- `references/00–07`：官方文档索引、原语、token、几何、gallery、评审、升级复核、完整导出清单（115 值导出 + 214 图标）。
- `templates/`：可挂载的组件测试页与设置卡片模板。
- `scripts/check-ui.mjs` 静态检查器，`test/check-ui.test.mjs` 检查器断言。

### 检查器

- 新增规则块分析：`elevation` 与 alias 边框叠加、`:hover` 未包 `@media (hover: hover)`、`50%/999px` 圆角未配 `corner-shape: round`、`!important`。
- 补全 JS 侧颜色函数检查（`oklch` / `oklab` / `lab` / `lch`）。
- `--ignore` 现在同时接受工作目录相对与 `--root` 相对路径。
- `--root` 不存在时返回 2，不再静默输出「干净」。
- 仓库级 `.dsh-ui-check.json`：检查器自身的测试夹具不再污染自检。

### 工程

- 新增 `package.json`（`test` / `check` / `verify` / 安装入口）与 GitHub Actions（Node 22/24 × Ubuntu/Windows）。
- 新增 `scripts/install.mjs`：`--user` / `--project` / `--dest` / `--check` / `--dry-run` / `--link`。

### 文档

- 版本基线统一为 2.0.0 / DSH 0.2.3-alpha.2。
- 字重规则修正：正文与控件 ≤500，展示级标题可用 600，禁止 `bold` / 700+。
- 明确 `--dsh-content-font-size` 只约束内容区；控件与设置行用与官方一致的固定档位。
- 说明 `--dsw-focus-ring-color`、`--dsh-hairline-width` 在安装产物中未定义，必须带兜底值；补 `--dsh-code-font-size`。
- 说明原语包不在桌面安装产物的 `node_modules` 中，导出核对走运行时或源码仓。
- `04-gallery.md` 注明参考插件为仓库外示例。

### 旧版说明

- `v1.2.0` 及更早是「组件开发规范」文件夹形态，已被 2.0.0 取代；对应分支已删除，历史保留在 tag `v1.2.0`。

## 1.2.0 — 2026-11-24

- 补充主题作用域、色彩配对与嵌套验收规则。
- 对齐 DSH 0.2.2-rc.5。

## 1.1.0 — 2026-11-22

- 标注 skill 版本；标准化 skill 结构，通用化规范路径。
- 统一 LF 换行，规范文件夹同步仓库地址。

## 1.0.0 — 2026-11-22

- 首次公开发布：DSH 组件开发 skill 与可移植规范文件夹。
- 覆盖宿主加载器、12 个适配层、10 篇组件页、组件测试页骨架、几何/token、深色岛、验收清单、升级复核、契约 JSON、自检脚本。