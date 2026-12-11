# Darcula × One Dark Pro Mix

> **JetBrains Darcula 的界面 + One Dark Pro 的语法高亮** —— 一个把两套经典深色主题各取所长的 VS Code 混合主题。

> 预览图：`preview.png`（就在扩展目录里，直接用图片查看器打开）。

Darcula 的灰色界面（`#3C3F41` 面板 / `#2B2B2B` 编辑器 / 蓝色选中）看起来稳重、不刺眼；
One Dark Pro 的词法配色（紫色关键字、绿色字符串、蓝色函数、黄色类型）识别度高。
本主题把这两件事分开处理：**界面用 Darcula，词法用 One Dark Pro**。

---

## 配色分配

### Darcula 负责（界面层，76 键原样）

| VS Code 键 | 值 |
| --- | --- |
| `editor.background` | `#2B2B2B` |
| `editor.lineHighlightBackground` | `#323232` |
| `editor.selectionBackground` | `#264F78` |
| `editorLineNumber.foreground` / `.activeForeground` | `#606366` / `#a4a3a3` |
| `editorGutter.background` | `#313335` |
| `sideBar` / `activityBar` / `statusBar` / `panel` / `titleBar` / 非活动标签 | `#3C3F41` |
| `tab.activeBackground` | `#515658` |
| 边框 `*.border` | `#323232` |
| `list.activeSelectionBackground` / `editorSuggestWidget.selectedBackground` | `#4B6EAF` |
| `editorGroupHeader.tabsBorder` / `input.background` | `#505050` / `#45494A` |
| `terminal.background` | `#2B2B2B` |

### 由 Darcula 调色板补齐的 275 键

Darcula 原扩展只定义 76 个颜色键，其余 849 个 id 交给 VS Code。本主题用**同一套 Darcula 调色板**
（`#4B6EAF` 蓝、`#CC7832` 橙、`#FFC66D` 金、`#6A8759` 绿、`#A5C261` 亮绿、`#9876AA` 紫、`#8888C6` 蓝紫、
`#6897BB` 信息蓝、`#BBB529` 黄、`#FF6B68` 红、`#20999D` 青）补齐了其中 275 个，合计 **351 个界面颜色键**：
差异视图、行号沟槽、概览标尺、小地图、查找匹配、词高亮、括号配对、输入校验、通知、按钮、徽章、
滚动条、粘性滚动、终端 ANSI、Git/SCM 图谱、Inlay Hints、内联聊天与 Agents 面板。

> 1.0.3 曾把这 275 个键全部删掉，改成「一律交给 VS Code，求得与 Darcula 逐像素一致」。
> 1.0.5 按需求回滚到这套配色（6 层彩虹括号等更容易分辨层级），代价是个别键会和 Darcula 不同 —— 
> 因此改为**逐键手工核对**，见下。

### 手工修正记录（警告 / 错误 / 信息色）

补色时按调色板意译了这几个键，但 Darcula 对它们不取调色板色，而是用 VS Code 的硬编码值。
已按 Darcula 的实际渲染值手工改回：

| 键 | 曾用值 | 现行值 | Darcula 的取值来源 |
| --- | --- | --- | --- |
| `inputValidation.errorBackground` | `#FF6B68` | `#5A1D1D` | VS Code 硬编码 |
| `inputValidation.errorBorder` | `#FF6B68` | `#BE1100` | VS Code 硬编码 |
| `inputValidation.warningBackground` | `#BBB529` | `#352A05` | VS Code 硬编码 |
| `inputValidation.warningBorder` | `#BBB529` | `#B89500` | VS Code 硬编码 |
| `inputValidation.infoBackground` | `#6897BB` | `#063B49` | VS Code 硬编码 |
| `inputValidation.infoBorder` | `#6897BB` | `#007ACC` | VS Code 硬编码 |

这三个框的**边界色**（`#BE1100` / `#B89500` / `#007ACC`）在深色底上偏亮是 VS Code 的设计，
Darcula 里同样如此；只有背景色才是深色的。

### 彩虹括号

VS Code 只给括号的第 **1–3** 层颜色（`#FFD700` / `#DA70D6` / `#179FFF`），第 **4–6** 层的注册值是
`#00000000` —— 全透明，嵌套一深就退回普通字色。本主题用 6 个 Darcula 调色板色相铺满 6 层：

| 键 | 值 | Darcula 调色板里的角色 |
| --- | --- | --- |
| `editorBracketHighlight.foreground1` | `#FFC66D` | 金（函数/注解） |
| `editorBracketHighlight.foreground2` | `#9876AA` | 紫（字段/变量） |
| `editorBracketHighlight.foreground3` | `#6A8759` | 绿（字符串） |
| `editorBracketHighlight.foreground4` | `#6897BB` | 蓝（数字/信息） |
| `editorBracketHighlight.foreground5` | `#CC7832` | 橙（关键字/操作符） |
| `editorBracketHighlight.foreground6` | `#8888C6` | 蓝紫（类型参数） |
| `editorBracketHighlight.unexpectedBracket.foreground` | `#FF6B68` | 红（错误） |

### 唯一一处刻意的偏离：`editor.foreground`

| 键 | Darcula | 本主题 | 原因 |
| --- | --- | --- | --- |
| `editor.foreground` | `#A9B7C6` | `#ABB2BF` | 它是**未被词法规则命中的 token** 的颜色，属于词法层的最低层。 |

如果保留 Darcula 的 `#A9B7C6`，同一个文件里就会出现两种接近但不同的灰色：
命中 ODP 规则的标点（如 `,` `;` `()`）是 `#ABB2BF`，未命中的（如 `::` `<` `>`）是 `#A9B7C6`，
并排时能看出色差。把这一层交给 One Dark Pro，才会让“词法配色 100% 来自 One Dark Pro”真正成立。

它连带影响 7 个文本类派生键（`editorSuggestWidget.foreground`、`editorSuggestWidgetStatus.foreground`、
`editorGutter.itemGlyphForeground`、`editorGutter.commentGlyphForeground` 等），色差 ΔRGB ≈ 9，
都属于「文字颜色」，与词法层同源。其余 75 个 Darcula 原值一字节不改。

### One Dark Pro 负责（词法层）

`tokenColors`（276 条规则）、`semanticTokenColors`（10 条）与字体样式原样取自 `OneDark-Pro.json`：

| 词法类别 | 颜色 |
| --- | --- |
| 关键字 / 控制流 / storage | `#C678DD` |
| 字符串 / 正则内绿色部分 | `#98C379` |
| 数字 / 常量 / 属性名 | `#D19A66` |
| 函数 / 方法 / 装饰器 | `#61AFEF` |
| 类型 / 类 / 命名空间 | `#E5C07B` |
| 变量 / 参数 / 标签 | `#E06C75` |
| 语言内建 / support | `#56B6C2` |
| 注释（斜体） | `#7F848E` |
| 默认前景 / 标点 | `#ABB2BF` |

### 41 条补丁规则

Darcula 扩展比 One Dark Pro 多出 47 条语言级规则（Go、Rust、C++、JSDoc、CSS、Markdown 等），
这些 scope 在 One Dark Pro 里没有对应项。为了不让这些语言掉回无标注的前景色，主题在
One Dark Pro 规则**之后**追加 41 条补丁，颜色全部映射到 One Dark Pro 调色板中的同一角色
（例如 Rust 生命周期 → `#E5C07B` 类型色、C/C++ 预处理指令 → `#C678DD` 关键字色）。

47 → 41 的差额来自两处合并与一处刻意舍弃：

* Darcula 的 `source.cpp`（整个 C++ 文件染成一种颜色）被丢弃 —— 它会把 One Dark Pro 的
  词法着色整片覆盖掉；
* Rust 的 `variable.other.rust` / `entity.name.function.rust` 拆成变量色与函数色两条，而不是同色；
* 作用相同、只是 scope 写法不同的规则被合并成一条。

因此词法层只存在 One Dark Pro 的 9 个色相 —— 构建脚本会逐条校验这一点。

---

## 安装

本仓库只产出扩展包，**尚未安装**。任选一种方式：

```bash
# 方式一：命令行安装 VSIX
code --install-extension darcula-onedark-mix-1.0.0.vsix
```

```text
# 方式二：VS Code 内
扩展视图 → ... 菜单 → Install from VSIX... → 选择 darcula-onedark-mix-1.0.0.vsix
```

```text
# 方式三：直接把目录放进扩展目录（开发/试验用）
复制 darcula-onedark-mix/ 到 %USERPROFILE%\.vscode\extensions\
```

启用：`Ctrl+K Ctrl+T` → 选择 **Darcula × One Dark Pro Mix**。

## 说明

* UI 主题类型为 `vs-dark`，`semanticHighlighting` 已开启，需要语言扩展提供语义高亮才会生效。
* Darcula 原主题把 `focusBorder` 设为全透明（`#FFFFFF00`），本主题保持这一行为。
* 注释沿用 One Dark Pro 的 `#7F848E` 斜体；它与 Darcula 的 `#808080` 极为接近，但更偏冷一点。
* 界面层有 275 个键是「按 Darcula 调色板意译」而非 Darcula 原值；发现某处与 Darcula 不一致时，
  逐个报颜色即可，改的是主题 JSON 里对应的那一行。
* 只会覆盖配色，不修改任何 `editor.*` 用户设置，也不注册命令或激活代码。

## 目录结构

```text
darcula-onedark-mix/
├── package.json                                 扩展清单
├── icon.png                                     扩展图标
├── preview.png                                  预览图
├── README.md / CHANGELOG.md / LICENSE.txt
└── themes/
    └── Darcula-One-Dark-Pro-Mix-color-theme.json   主题本体（唯一真源：351 色 + 317 条词法规则）

tools/                 （工具，不打包进扩展）
├── audit-vscode-colors.js  诊断：求解 VS Code 925 个颜色 id，对比「Darcula 渲染」与「本主题」
├── overrides.js            刻意偏离清单（彩虹括号 + editor.foreground），供审计分类
├── jsonc.js                JSONC 解析（Darcula 主题含注释）
├── make-icon.js            生成 icon.png
├── render-preview.ps1      生成 preview.png
└── legacy/
    └── build-theme.js      已停用的生成脚本（会覆盖手工修改，需显式开关才会跑）
```

## 维护方式

**主题 JSON 是唯一真源，不再由脚本生成。** 改配色就直接编辑

```text
darcula-onedark-mix/themes/Darcula-One-Dark-Pro-Mix-color-theme.json
```

需要核对某个键和 Darcula 差在哪时，用审计脚本单键查询：

```bash
node tools/audit-vscode-colors.js --id=inputValidation.errorBackground
#   darcula      : #5a1d1d
#   mix          : #5a1d1d
#   in mix file  : #5A1D1D

node tools/audit-vscode-colors.js            # 全量差异报告（按色差排序）
node tools/audit-vscode-colors.js --strict   # 任何「本主题覆盖且与 Darcula 不同」的键都会失败
```

它把 VS Code 安装包里 925 个颜色 id 的注册表达式（字面量、颜色引用、`lighten` / `makeOpaque` /
`oneOf` 等变换）解析并求值两次：一次以 Darcula 的颜色为变量，一次以本主题的颜色为变量，再 diff 结果。
报告会把每条差异标成 `intentional`（`tools/overrides.js` 里的刻意偏离）、`text-layer`
（`editor.foreground` 的文本色派生，ΔRGB ≈ 9）或 `overridden`（本主题自己定的值）。

改完 JSON 后重新打包：

```bash
cd darcula-onedark-mix
npx @vscode/vsce package --out ../darcula-onedark-mix-<版本>.vsix --allow-missing-repository
```

`tools/legacy/build-theme.js` 仅作为 1.0.0–1.0.2 那 275 个键的推导记录保留，默认拒绝运行。

词法层仍做过回归检查：把主题交给 Shiki 解析 Rust / Python / C++ / Go / JavaScript / Markdown 样例，
输出里出现的每一种字色都属于 One Dark Pro 的 9 个色相。

## 许可与致谢

本主题是两套 MIT 授权主题的衍生作品，遵循 MIT：

* **One Dark Pro** — © Binaryify / zhuangtongfa（`zhuangtongfa.material-theme`，MIT）：词法配色、语义颜色
* **JetBrains Darcula Theme** — © 2021 Mohamed Anan（`Anan.jetbrains-darcula-theme`，MIT）：界面配色
* **Atom One Dark** — © GitHub, Inc.（MIT）：One Dark Pro 的配色来源
* **Darcula** — © JetBrains s.r.o.：Darcula 调色板的原始设计来源

完整条文见扩展目录内的 `LICENSE.txt`。
