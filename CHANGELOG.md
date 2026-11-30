# 更新记录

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
