# Changelog

## 1.0.5 — 2026-06-11

**回滚到 1.0.2 的配色基线。** 1.0.3 / 1.0.4 为了「界面与 Darcula 逐像素一致」删掉了 275 个键，
虽然消掉了所有不一致，但也失去了 6 层彩虹括号等更容易分辨层级的效果，故整体退回。

* 主题恢复为 **351 个界面颜色键 + 317 条词法规则**，与 1.0.2 相同。
* **警告/错误/信息色改回 Darcula 的实际取值**（手工逐键修改，不再由脚本推导）：

  | 键 | 1.0.2 | 1.0.5 |
  | --- | --- | --- |
  | `inputValidation.errorBackground` | `#FF6B68` | `#5A1D1D` |
  | `inputValidation.errorBorder` | `#FF6B68` | `#BE1100` |
  | `inputValidation.warningBackground` | `#BBB529` | `#352A05` |
  | `inputValidation.warningBorder` | `#BBB529` | `#B89500` |
  | `inputValidation.infoBackground` | `#6897BB` | `#063B49` |
  | `inputValidation.infoBorder` | `#6897BB` | `#007ACC` |

### 工作流变更

* 生成脚本停用并移到 `tools/legacy/build-theme.js`，默认拒绝运行（需显式开关）。
* **主题 JSON 成为唯一真源**，配色逐个手工编辑；改动记入 README 的「手工修正记录」。
* `tools/audit-vscode-colors.js` 转为诊断工具：`--id=<颜色id>` 查单个键在 Darcula / 本主题下的取值，
  默认报告模式（不再因 `overridden` 而失败），`--strict` 可恢复门禁行为。

## 1.0.4 — 2026-06-11

加回彩虹括号（应要求）。VS Code 只给括号的第 1–3 层颜色 —— `#FFD700` / `#DA70D6` / `#179FFF`，
第 4–6 层的注册值是 `#00000000`（全透明），嵌套一深就退回普通字色，相邻层级难分辨。
本版用 6 个 Darcula 调色板色相覆盖 6 层：

| 键 | 值 |
| --- | --- |
| `editorBracketHighlight.foreground1..6` | `#FFC66D` `#9876AA` `#6A8759` `#6897BB` `#CC7832` `#8888C6` |
| `editorBracketHighlight.unexpectedBracket.foreground` | `#FF6B68`（默认是半透明 `#FF1212CC`） |

界面键从 76 → 83，其余仍然全部交给 VS Code（与 Darcula 逐像素一致）。

### 工程

* 所有刻意偏离集中到 `tools/overrides.js`，构建脚本与审计脚本共用同一份清单。
* `audit-vscode-colors.js` 现在会把差异分类为 `intentional` / `text-layer` / `UNEXPECTED`，
  出现 `UNEXPECTED` 直接以退出码 1 失败；新增 `--id=<colour.id>` 用于排查单个键。
* 修掉审计里 `new ro(...)` 字面量解析失败的问题（箭头函数不能用 `new`），
  之前因此漏报了 `unexpectedBracket.foreground`。

## 1.0.3 — 2026-06-11

修复设置页里非法输入（例如把字号填成 `1`）时错误提示框变亮红：Darcula 显示 `#5A1D1D`，mix 显示 `#FF6B68`。

根因不是某一个值写错，而是一类做法有问题：1.0.2 里我用 Darcula 调色板「补齐」了 275 个 Darcula 未定义的键，
把它们覆盖成了自拟值。而这些键原本由 VS Code 的注册表决定（硬编码字面量或按其它颜色现算），
那个现算结果**就是 Darcula 的界面**。

### 破坏性变更

* 删除全部 275 个自拟 UI 键，主题只保留 Darcula 定义的 **76** 个键 + `editor.foreground` 覆盖。
* 新增 `tools/audit-vscode-colors.js`：从 VS Code 安装包里抓出 925 个颜色 id 的注册逻辑，
  分别用 Darcula 与 mix 的颜色求解，diff 两者结果。当前差异只剩 8 处，全部由
  `editor.foreground` 覆盖及其文本类派生键导致（ΔRGB ≈ 9）。
* 构建脚本新增断言：出现任何 Darcula 未定义的颜色 id 直接失败。

### 对照

| 键 | 1.0.2 | 1.0.3（= Darcula） |
| --- | --- | --- |
| `inputValidation.errorBackground` | `#FF6B68` | `#5A1D1D` |
| `inputValidation.warningBackground` / `.infoBackground` | `#BBB529` / `#6897BB` | `#352A05` / `#063B49` |
| `inputValidation.errorBorder` / `.warningBorder` / `.infoBorder` | 自拟 | `#BE1100` / `#B89500` / `#007ACC` |
| `surface.border` 等 4 个 | 自拟 | `#515455` |
| `badge.background` / `descriptionForeground` | `#4B6EAF` / `#808080` | `#4D4D4D` / `#CCCCCCB3` |
| 终端 ANSI / 括号配对 / 空白符 / diff 底色 … | 自拟 | VS Code 默认（与 Darcula 相同） |

## 1.0.2 — 2026-06-11

修复：把一批「Darcula 未定义、由 VS Code 现算或继承」的键对齐成 Darcula 屏幕上真正的取值，
而不是我先前自拟的背景色。

| 键 | 1.0.1 | 1.0.2 | 依据 |
| --- | --- | --- | --- |
| `surface.background` | `#2B2B2B` | `#3C3F41` | 默认继承 `sideBar.background` |
| `modernUI.shellBackground` | `#2B2B2B` | `#3C3F41` | 默认继承 `titleBar.activeBackground` |
| `modernUI.inactiveShellBackground` | `#2B2B2B` | `#313335` | 默认继承 `titleBar.inactiveBackground` |
| `modernActivityBar.background` | `#2B2B2B` | `#3C3F41` | 默认继承 `activityBar.background` |
| `modernActivityBar.inactiveBackground` | `#2B2B2B` | `#3C3F41` | 同上 |
| `editorHoverWidget.statusBarBackground` | `#2B2B2B` | `#3B3D40` | `lighten(editorWidget.background #313335, .2)` |
| `peekViewResult.background` | `#2B2B2B` | `#252526` | VS Code 硬编码默认值 |
| `walkThrough.embeddedEditorBackground` | `#2B2B2B` | `#00000066` | VS Code 用 40% 黑覆盖 |

顺带更正 1.0.1 说明里的一处误读：粘性滚动（`editorStickyScroll.*`）、`multiDiffEditor.background`、
`editorGroupHeader.noTabsBackground`、`agents.background` 的注册默认值其实是 `editor.background`，
本来就等于 Darcula 的 `#2B2B2B`，无需改动（`#2A2D2E` 是 `editorStickyScrollHover.background` 的值）。

## 1.0.1 — 2026-06-11

修复：`surface.border` 及其继承者 `editor.border` / `modernPanel.border` /
`modernActivityBar.border` 原本被设成编辑器底色 `#2B2B2B`，导致这些边框在界面上不可见。

Darcula 并没有定义这四个键，VS Code 会把 `surface.border` 算成
「15% `#CCCCCC` 叠在 `surface.background` 上」，在 Darcula 的 `#3C3F41` 面板上恰好得到
`#515455`，其余三个键再继承它。1.0.1 把这四个键固定为 `#515455`，
使混合主题渲染出与 Darcula 完全一致的那道分隔线。

## 1.0.0 — 2026-06-11

首次发布。

### 配色

* 界面层：完整继承 `Anan.jetbrains-darcula-theme` 的全部 76 个颜色键。
  唯一例外是 `editor.foreground`（`#A9B7C6` → `#ABB2BF`），把它交给词法层，
  避免同文件里出现两种近似的默认字色。
* 界面层扩展：以 Darcula 调色板补齐 275 个 VS Code 颜色键（差异视图、括号配对、
  Inlay Hints、终端 ANSI、Git/SCM、粘性滚动、聊天/Agents 等），合计 351 键。
* 词法层：完整继承 `zhuangtongfa.material-theme`（One Dark Pro）的 276 条 `tokenColors`
  规则与 10 条 `semanticTokenColors`。
* 词法层补丁：追加 41 条规则，覆盖 Go / Rust / C++ / JSDoc / CSS / Markdown 等
  One Dark Pro 未定义、而 Darcula 有定义的 scope，颜色取自 One Dark Pro 调色板。
* 字体样式沿用 One Dark Pro：注释与 `variable.parameter` 斜体。

### 工程

* `tools/build-theme.js` 从两个已安装扩展生成主题，并在写出前断言：
  Darcula 的原始颜色值未被篡改、所有颜色字面量合法、词法层不出现 One Dark Pro 调色板以外的颜色。
