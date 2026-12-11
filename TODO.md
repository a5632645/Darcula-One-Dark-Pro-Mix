# 待定事项

> 「以后一个一个改」的清单。做完一条就勾掉，并在 `darcula-onedark-mix/CHANGELOG.md` 里记一笔。
>
> 查某个键「Darcula 渲染成什么 / 本主题现在是什么」：
>
> ```bash
> node tools/audit-vscode-colors.js --id=inputValidation.errorBackground
> ```

## 0. 已确定的约定

- **主题 JSON 是唯一真源**：`darcula-onedark-mix/themes/Darcula-One-Dark-Pro-Mix-color-theme.json`，
  直接手改，不再用脚本生成（`tools/legacy/build-theme.js` 已归档，默认拒绝运行）。
- 词法层（`tokenColors` / `semanticTokenColors`）来自 One Dark Pro，改动需保持只有那 9 个色相。
- 每次配色改动都要在 `CHANGELOG.md` 留一行，提交信息写成 `colour: <颜色id> #旧值 -> #新值（原因）`。

## 1. 警告 / 错误 / 信息色

已确认并改完（1.0.5）：

| 键 | 现状 | 依据 |
| --- | --- | --- |
| `inputValidation.errorBackground` | `#5A1D1D` | Darcula 取 VS Code 硬编码值 |
| `inputValidation.errorBorder` | `#BE1100` | 同上 |
| `inputValidation.warningBackground` | `#352A05` | 同上 |
| `inputValidation.warningBorder` | `#B89500` | 同上 |
| `inputValidation.infoBackground` | `#063B49` | 同上 |
| `inputValidation.infoBorder` | `#007ACC` | 同上 |

待定（同一族，目前仍是「按调色板意译」的值）：

- [ ] `editorError.foreground` — 本主题 `#FF6B68` / Darcula `#F14C4C`（错误文字、波浪线）
- [ ] `editorWarning.foreground` — `#BBB529` / `#CCA700`
- [ ] `errorForeground` — `#FF6B68` / `#F48771`（未分类错误的兜底前色）
- [ ] `statusBarItem.errorBackground` — `#FF6B68` / `#C72E0F`（状态栏错误块）
- [ ] `statusBarItem.warningBackground` — `#BBB529` / `#7A6400`
- [ ] `notificationsErrorIcon.foreground` — `#FF6B68` / `#F14C4C`
- [ ] `notificationsWarningIcon.foreground` — `#BBB529` / 待查
- [ ] `editorOverviewRuler.errorForeground` / `.warningForeground` — `#FF6B68` / `#FF1212B3`

注：`list.errorForeground` / `list.warningForeground` 是 Darcula 原值（`#FF6B68` / `#BBB529`），保持不变。

## 2. 括号竖线（bracket pair guides）

现状：只定义了 1–3 层，`#4B6EAF` 的不同透明度；4–6 层未定义（VS Code 默认全透明）。

- [ ] 是否按 6 层铺满（与彩虹括号一一对应），还是保持「1–3 层淡蓝竖线」
- 相关键：`editorBracketPairGuide.background1..6`、`editorBracketPairGuide.activeBackground1..6`
- 顺带：`editorBracketMatch.background` / `.border` 目前是 `#4B6EAF4D` / `#4B6EAF`

## 3. 275 个补齐键的长期核对

按「肉眼出现频率 × 违和程度」排序推进，每次改 1–5 个键：

1. [ ] 终端 ANSI 16 色（`terminal.ansi*`）—— 目前是 Darcula 调色板推导，Darcula 原主题用 VS Code 默认
2. [ ] 差异编辑器（`diffEditor.*`、`editorGutter.*`、`editorOverviewRuler.*`）
3. [ ] 查找 / 选中 / 词高亮（`editor.findMatch*`、`editor.wordHighlight*`）
4. [ ] 按钮、徽章、复选框（`button.*`、`badge.*`、`checkbox.*`）
5. [ ] 状态栏与通知（`statusBarItem.*`、`notifications*`）
6. [ ] 聊天 / 内联聊天 / Agents（`chat.*`、`inlineChat*`、`agents*`）
7. [ ] 滚动条、粘性滚动、括号（`scrollbar*`、`*StickyScroll*`、`editorBracket*`）

## 4. 版本号命名

- 现状：`1.0.5` 的内容 = `1.0.2` 配色 + 6 个手工修正；用 1.0.5 只是为了安装是「升级」。
- [ ] 是否在 `package.json` 里回到 `1.0.2`（需要 `--force` 安装）
- [ ] 或者用 `1.1.0` 标记「配色基线已定稿」

## 5. 发布相关（可选）

- [ ] `publisher` 目前是占位的 `kawai`；上架需要真实 publisher 账号
- [ ] `repository` 为空 → README 里不能放相对路径的图片（vsce 会报错），现在用文字说明 preview.png
- [ ] 若要发布 marketplace：加真实 repository、把预览图换成绝对 URL
- [ ] `icon.png`（128×128）已满足要求，可选做一次视觉优化

## 6. 工程可选项

- [ ] 把 Shiki 词法回归脚本收进 `tools/`（现在在 `%TEMP%/shikicheck`），并加 `npm run verify`
- [ ] `node tools/audit-vscode-colors.js --strict` 接进提交前检查
- [ ] 每次改配色后重新渲染 `preview.png`（`powershell -File tools/render-preview.ps1`）
- [ ] 是否删除 `tools/legacy/build-theme.js`（保留可作 1.0.0–1.0.2 的推导记录）
- [ ] `preview.png` 里的示例代码只覆盖 Rust，可补一张 Markdown/Python 的对照图
