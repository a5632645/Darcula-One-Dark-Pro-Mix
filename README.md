# Darcula × One Dark Pro Mix — 工作区

JetBrains Darcula 的界面 + One Dark Pro 的语法高亮，打包成一个 VS Code 主题扩展。

- **配色原则**：界面用 Darcula（76 键原样 + 275 键按同一调色板补齐），词法用 One Dark Pro（276 条规则 + 41 条补丁）。
- **主题文件是唯一真源**：配色改动直接编辑 JSON，不再由脚本生成。
- **待办事项**见 [TODO.md](TODO.md)。

## 目录

```text
darcula-onedark-mix/            扩展源码（打包用的就是它）
├── package.json / icon.png / preview.png
├── README.md / CHANGELOG.md / LICENSE.txt
└── themes/
    └── Darcula-One-Dark-Pro-Mix-color-theme.json    351 界面键 + 317 词法规则

tools/                          校验与诊断（不进扩展包）
├── audit-vscode-colors.js      求解 VS Code 925 个颜色 id，对比「Darcula 渲染」与「本主题」
├── overrides.js                刻意偏离清单（彩虹括号 + editor.foreground）
├── jsonc.js                    JSONC 解析（Darcula 原主题含注释）
├── make-icon.js                生成 icon.png
├── render-preview.ps1          生成 preview.png
└── legacy/build-theme.js       已停用的生成脚本（1.0.0–1.0.2 的推导记录）
```

## 常用命令

```bash
# 单键核对：这个键在 Darcula 里渲染成什么？
node tools/audit-vscode-colors.js --id=editorWarning.foreground

# 全量差异报告（intentional / text-layer / overridden 三类）
node tools/audit-vscode-colors.js

# 打包
cd darcula-onedark-mix
npx @vscode/vsce package --out ../darcula-onedark-mix-<版本>.vsix --allow-missing-repository

# 安装（-force 用于覆盖同版本）
code --install-extension darcula-onedark-mix-<版本>.vsix --force
```

## 版本

当前 `1.0.5`，打有标签 `v1.0.5`（标签内容 = 该次发布包内的文件）。

```bash
git log --oneline --decorate
git tag -n
git checkout v1.0.5 -- darcula-onedark-mix     # 取回某个已发布版本的配色
```

变更历史见 `darcula-onedark-mix/CHANGELOG.md`；`*.vsix` 是构建产物，已在 `.gitignore` 中排除。
