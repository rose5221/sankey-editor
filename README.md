# Sankey Studio · 在线桑基图生成器

一个基于 [d3-sankey](https://github.com/d3/d3-sankey) 的纯前端桑基图（流向图）生成与编辑网站。
无需后端、无需构建，打开网址即可在线绘制、编辑、导入与导出桑基图。

> 在线地址：<https://rose5221.github.io/sankey-editor/>　·　GitHub 仓库：<https://github.com/rose5221/sankey-editor>

![Sankey Studio 界面预览](docs/preview.png)

## 功能

| 模块 | 说明 |
| --- | --- |
| 节点编辑 | 新增 / 删除 / 重命名节点，实时查看节点流量数值 |
| 连线编辑 | 任意「源节点 → 目标节点 + 数值」组合，支持拖拽调整节点上下顺序 |
| 悬停交互 | 悬停节点高亮其上下游链路，悬停连线显示数值与占比 |
| 数据导入 | 粘贴「源,目标,数值」表格（CSV / TSV）、粘贴 JSON、导入本地文件、读取剪贴板 |
| 数据导出 | 导出 JSON（可再次导入）、SVG 矢量图、PNG 位图（2 倍分辨率）、CSV 表格 |
| 分享 | 一键生成带数据的分享链接，接收方打开即还原图表；也可复制 iframe 嵌入代码 |
| 图表风格 | 9 套配色主题（含「杂志大地色」「青瓷雅绿」）、端部色块标签、按列占比、按列分层着色、中英双语、渐变连线 |
| 样式调节 | 着色方式、标签内容 / 标签样式、4 种对齐方式、4 种连线曲线、节点宽度 / 间距 / 字号 / 透明度、背景色 |
| 画布 | 缩放平移、适应窗口、自适应或固定导出尺寸（1920×1080 等） |
| 内置示例 | 人群桑基图、园区客流、能源生产与消费、资金流向、空白画布 |
| 其它 | 撤销 / 重做（Ctrl+Z / Ctrl+Shift+Z）、本地自动存档、环形数据检测 |

## 快速开始

本地预览（任选其一）：

```bash
# Python
python3 -m http.server 8080

# Node
npx serve .
```

然后访问 <http://localhost:8080>。

运行内置的冒烟测试：

```bash
npm test
```

## 数据格式

CSV / 表格（第一行表头可省略，支持中文表头）：

```csv
来源,去向,数值
地铁,办公区,320
公交,研发楼,120
```

JSON（可直接用本站导出，再导入）：

```json
{
  "title": "图表标题",
  "subtitle": "副标题",
  "nodes": [
    { "id": "n1", "name": "地铁", "sub": "Metro" },
    { "id": "n2", "name": "办公区", "sub": "Office Area" }
  ],
  "links": [{ "id": "l1", "source": "n1", "target": "n2", "value": 320 }],
  "options": { "theme": "editorial", "align": "justify" }
}
```

`source` / `target` 既可以使用节点 `id`，也可以使用节点名称或节点序号。
节点的 `sub` 字段是可选副标题（英文 / 备注），开启「显示节点副标题」后会渲染在名称下方；CSV 中也可以把名称写成 `地铁|Metro` 的简写形式。

## 图表风格

- **端部色块标签**：首列与末列节点渲染成与节点等高的实心色块，自动计算「按列合计」的百分比（`58%`、`16.5%` 这类杂志式标注），中间列保留轻量胶囊标签。
- **按列分层着色**：主题可为每一列定义专属色板，同列节点在同一色系内循环取色，左右两端的色块与中间流带形成色彩叙事。
- **中英双语**：节点名称下方可显示英文副标题，适合论文插图与汇报展示。
- **渐变流带**：连线沿「源色 → 目标色」渐变，配合低透明度刻画密集流向的层次。
- **杂志大地色 / 青瓷雅绿**：两套偏印刷质感的主题，默认示例「园区客流」即使用杂志大地色排布。

![人群桑基图（杂志大地色 · 端部色块标签）](docs/crowd.jpg)

## 目录结构

```
.
├── index.html            # 页面骨架
├── styles/app.css        # 界面样式
├── js/
│   ├── app.js            # 交互主逻辑（编辑、拖拽、缩放、导入导出）
│   ├── render.js         # d3-sankey 布局 + SVG 生成（画布与导出共用同一套代码）
│   ├── state.js          # 数据模型、归一化、环路检测
│   ├── io.js             # JSON / CSV / SVG / PNG 导入导出、分享链接编解码
│   └── samples.js        # 内置示例数据
├── docs/                 # README 预览图（界面截图）
├── vendor/               # 本地内置的 d3@7 与 d3-sankey@0.12.3（离线可用，无 CDN 依赖）
├── scripts/smoke-test.mjs
├── LICENSE / NOTICE      # 本项目的 MIT 许可与第三方库版权声明
└── .nojekyll             # 让 GitHub Pages 以静态方式原样发布
```

## 部署到 GitHub Pages

1. 在仓库 **Settings → Pages** 中，将 **Source** 设为 `Deploy from a branch`，分支选择 `main`、目录选择 `/ (root)`；
2. 等待 1–2 分钟，站点地址为 `https://<用户名>.github.io/<仓库名>/`。

本项目为纯静态站点，无需任何构建步骤。

## 效果展示

能源生产与消费（经典蓝 · 纯文字标签）：

![能源生产与消费桑基图（经典蓝）](docs/sample-energy.png)

深色主题效果见 [docs/sample-energy-dark.png](docs/sample-energy-dark.png)。

## 技术说明与致谢

- 布局算法：[d3-sankey](https://github.com/d3/d3-sankey) v0.12.3（Mike Bostock，ISC License）
- 图形与交互：[d3](https://d3js.org/) v7（Mike Bostock，ISC License）

两个库均以 UMD 形式内置在 `vendor/` 目录中，页面不依赖任何外部 CDN。
