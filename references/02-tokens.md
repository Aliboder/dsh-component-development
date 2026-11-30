# 02 · Token 与材质

> token 值以已安装的 `@deepseek-ai/dsh-client-ui-theme/src/styles/*.css` 为准（本文件按 0.2.3-alpha.2 核对）。这里只写“怎么用”，不复制整份清单。

## 三层 token

| 层 | 例子 | 谁用 |
|---|---|---|
| 静态色板 `--dsw-static-*` | `--dsw-static-neutral-bluish-50` | 只允许主题层与“内容固定配色”例外 |
| 语义别名 `--dsw-alias-*` | `--dsw-alias-label-primary` | 插件功能样式**唯一**颜色来源 |
| 组件/场景 token | `--dsw-elevation-*` `--dsw-focus-ring-*` `--dsw-menu-surface-fill` `--dsw-radius-*` | 对应材质与几何 |

插件 CSS 只读语义别名和场景 token；**不写** `--dsw-static-*`、不写十六进制、`rgb()/rgba()/hsl()`、`white`、`black`。

## 按用途取 token

| 用途 | token |
|---|---|
| 主文字 | `--dsw-alias-label-primary` |
| 次文字 | `--dsw-alias-label-secondary` |
| 弱文字/说明 | `--dsw-alias-label-tertiary` |
| 彩色底上的文字 | `--dsw-alias-label-primary-foreground`、`--dsw-alias-label-on-color` |
| 页面底 | `--dsw-alias-bg-base` |
| 分层底 | `--dsw-alias-bg-layer-1` / `-2` / `-3` |
| 平台模块底 | `--dsw-alias-bg-module-platform` |
| 遮罩 | `--dsw-alias-bg-mask-1` / `-2` / `-3`；`--dsw-mask-blur: none`（主题不模糊背景，弹窗遮罩保持纯半透明） |
| 普通描边/分割线 | `--dsw-alias-border-l1` ~ `-l4`（按层级） |
| 选中描边 | `--dsw-alias-border-selected` |
| 悬停底 | `--dsw-alias-interactive-bg-hover` |
| 按下/选中底 | `--dsw-alias-interactive-bg-active` |
| 品牌 | `--dsw-alias-brand-primary`、`--dsw-alias-brand-text` |
| 状态 | `--dsw-alias-state-done-primary`、`-error-primary`、`-warn-primary`、`-success-primary`、`-idle-primary` |
| 主按钮 | `--dsw-alias-button-primary-fill` / `-hover` / `-dimmed` |
| 浮起按钮 | `--dsw-alias-button-floating-fill` / `-hover` |
| 工具栏按钮 | `--dsw-alias-button-tool-bar-fill` / `-hover` |
| 卡片 | `--dsw-alias-card-fill`、`--dsw-alias-settings-card-fill` / `-stroke` |
| 提示/浮窗 | `--dsw-alias-tooltip-bg` / `-label`、`--dsw-alias-toast-bg` / `-label` |
| 菜单 | `--dsw-menu-surface-fill`、`--dsw-specific-menu` |
| 阴影 | `--dsw-elevation-panel` / `-prominent` / `-soft`；`--dsw-elevation-stroke-color`（阴影自带的 0.5px 描边，可按表面或状态重绑/抑制） |
| 焦点环 | `--dsw-focus-ring-color`（没有静态默认值，必须写成 `var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary))`；pointer 模式下主题会把它设为 `transparent`）、`--dsw-focus-ring-width`（`focus.css` 定义为 `2px`） |
| 发丝线 | `0.5px`，或 `var(--dsh-hairline-width, 0.5px)`（ui-theme 运行时按 DPR 注入到 `documentElement`：`max(1, floor(0.5 * dpr)) / dpr`，并随分辨率变化更新） |
| 圆角 | `--dsw-radius-xs/sm/md/lg/xl/panel` |

完整列表见主题包 `design-platform.css` 与 `gradient-shadow-text.css`（elevation 在该文件）。

## 七条样式规则

1. **颜色只用别名。** 不在其中写颜色字面量；透明度 0 的 `rgba()` 是唯一例外。
2. **发丝线统一 0.5px。** 中性描边、输入框、卡片、行分割线、菜单分割线都用它；`dashed` 和状态色边框保留 1px。
3. **高表面用 elevation，不再叠边框。** 菜单、浮层、对话框、面板、悬浮按钮：`border: 0` + `box-shadow: var(--dsw-elevation-panel|prominent|soft)`；阴影已含 0.5px 描边。不要把 `--dsw-alias-border-*` 的 `border` 和 `elevation` 配在一起。**输入框是例外**：安装产物的 `Input` 用 `0.5px solid var(--dsw-alias-border-l4)` + `--dsw-alias-bg-layer-1` 底，没有阴影；`:focus-within` 只换描边色。
4. **不写主题选择器。** 插件 CSS 不出现 `[data-ds-dark-theme]`、`@media (prefers-color-scheme: dark)`；明暗由别名解析。
5. **hover 只在 hover 设备上生效。** `@media (hover: hover)` 包住 `:hover`；选中、按下、焦点样式放在外面。触控尺寸用 `(pointer: coarse)`（官方 `Input` 在该条件下把字号提到 16px）；JS 里的悬停预览读 `(any-hover: hover)`，并忽略 touch 进入事件。
6. **字重 ≤500（正文与控件）。** 展示级标题可用 600（官方设置页的卡片名就是 15/600）；禁止 `bold` / 700+。强调用字号或颜色，不靠加粗。
7. **字号与行高成对。** 同一个规则块里写了 `font-size`，就要有对应的 `line-height`；不要留下半套排版声明。

## 选择器与资源路径

- 最右侧的复合选择器用 class、id、属性或标签名作键；不要靠 `:not()`、`:empty()`、`:has()` 匹配。`:has()` 只写在被设置样式的元素上。
- 插件样式表里的相对 `url()` 指向本包 `src/client/assets/`，构建会改写成包资源 URL；带 fragment 或 query 的相对引用会让构建失败。

## 尺寸与字体

- 正文/控件文字：14/22；细节行 13/20；小号 12/18。不要为单个元素发明新字号。控件与设置行用固定档位（与官方设置页一致）；只有内容区跟随用户字号。
- 设置卡片：`--dsw-radius-xl` + `0.5px solid var(--dsw-alias-settings-card-stroke)` + `background: var(--dsw-alias-settings-card-fill)`。
- 输入框：高 32，内衬 `0 8px`，`--dsw-radius-md`，`border: 0.5px solid var(--dsw-alias-border-l4)` + `background: var(--dsw-alias-bg-layer-1)`；`:focus-within` 换描边色，不加阴影。`web-styling` 文本里把输入框归入 elevation 表面，与 0.2.3-alpha.2 的 `Input.module.css` 不一致，按已安装产物执行。
- 代码/终端：等宽字体走主题的 `--ds-font-family-code`，字号用 `--dsh-code-font-size` / `--dsh-terminal-font-size`，不要写字体栈。
- 主题插件在运行时注入三个字号变量：`--dsh-content-font-size`（内容区，10–22，默认 14）、`--dsh-code-font-size`（代码块，10–16，默认 11）、`--dsh-terminal-font-size`（终端，10–20，默认 13）。用户可在设置里改，插件不要缓存计算结果。

## 可点击文本（链接）

`color: var(--dsw-alias-link)`；`font-weight: 500`；默认无下划线，hover/focus 用点状下划线、3px offset。不要用默认蓝色或浏览器下划线。

## 菜单与滚动条

- 菜单一律用 `Menu` / `MenuSurface`；不要覆盖 `--dsw-menu-surface-fill` 或 `--dsw-menu-backdrop-filter`（主题的菜单 spec 会拒绝）。
- 滚动条用主题的共享皮肤（`scrollbar.css`，四个 `--dsw-alias-scrollbar-*` token）；容器只重绑 `--dsh-scrollbar-thumb{,-hover}`，不写 `::-webkit-scrollbar` 组件规则，也不在组件上写 `scrollbar-width` / `scrollbar-color`。
- 浮层与弹窗要给 Desktop 顶栏让位：菜单、Modal 读 `--dsh-frame-top-clearance`；macOS 的局部内缩用 `html[data-platform='darwin']` 作用域，不要写死像素。

## 主题跟随（浅色 / 深色 / 系统）

DSH 的 `light` / `dark` / `system` 由宿主解析（`system` 跟随操作系统），在 `body` 上设置 `data-ds-dark-theme` 并把别名解析成对应值。插件**不读取主题、不监听 `matchMedia`、不存储偏好**，只读 `--dsw-alias-*`；切换时页面即时变化，不需要刷新。

- 不写 `[data-ds-dark-theme]`、`@media (prefers-color-scheme)`。
- 不在 JS 里用 `matchMedia('(prefers-color-scheme: dark)')` 给 UI 选色；canvas / 图像内容确需例外时，加 `dsh-ui-allow` 并写原因。
- 不缓存颜色值，不在挂载时算一次主题。
- 分层不要只靠 `--dsw-alias-bg-layer-1/2/3` 的色差：当前两个主题里它们可能解析到同一中性底，层级要靠 elevation / 描边区分。
- 验证：设置 → 外观依次切 `light` / `dark` / `system`，保持页面不刷新；看文字对比、禁用、输入、选中、焦点环、图标、图片边框。

## 例外：内容固定配色的深色面

视频、音乐、图片、封面这类内容本身决定配色的面，可以固定为深色，不跟随主题。做法：**只在岛根重绑别名**，子控件继续读别名。

```css
/* dsh-ui file-role: content-fixed — 音乐播放器封面区，固定深色 */
.player-surface {
  --dsw-alias-label-primary: var(--dsw-static-neutral-bluish-50);
  --dsw-alias-label-secondary: var(--dsw-static-neutral-bluish-300);
  --dsw-alias-label-tertiary: var(--dsw-static-neutral-bluish-400);
  --dsw-alias-label-primary-foreground: var(--dsw-static-neutral-bluish-1000);
  --dsw-alias-bg-module-platform: var(--dsw-static-neutral-bluish-800);
  --dsw-alias-brand-primary: var(--dsw-static-neutral-bluish-50);
  --dsw-alias-switch-thumb: var(--dsw-static-neutral-bluish-400);
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.16);
}
```

要求：

- 只在岛根写一次，不在每个控件上重复；
- 文件顶部标记 `dsh-ui file-role: content-fixed`，说明为什么必须固定；
- 浅色/深色两种主题下都看一遍（岛本身不变，但周围与焦点环会变）；
- 不是“我喜欢深色”的理由；普通设置页、弹窗、列表不要用。

## 运行时读值

需要确认当前解析值时：

```js
getComputedStyle(document.body).getPropertyValue('--dsw-alias-label-primary').trim()
```

它用于调试和核对，不要把读到的值写回 CSS。

## 不要做

- 不复制 `--dsw-static-*` 的色值到功能样式。
- 不在插件里定义全局主题或新 token 前缀。
- 不使用 Tailwind 或第三方组件库（官方规范明确禁止）。
- 不覆盖原语的材质/类名/哈希类名。
