# 工具箱 Toolbox

在线使用：https://bko-cn.github.io/toolbox/

一个深色风格的在线开发者工具箱，历 13 个纯前端小工具。所有运算在浏览器本地完成，**不上传任何数据**。

## 工具列表

| 分类 | 工具 |
| --- | --- |
| 数据格式 | JSON 格式化（行列号报错）、Base64 编解码、URL 编解码与参数解析 |
| 文本处理 | 文本统计、命名与大小写转换 |
| 时间日期 | 时间戳 ↔ 时间双向转换 |
| 生成器 | UUID v4、随机密码、颜色转换（HEX/RGB/HSL） |
| 开发辅助 | SHA-1/256/384/512 哈希、正则测试、进制转换 |
| 图片 | 图片转 Base64 |

## 技术

原生 HTML / CSS / JavaScript，无构建、无依赖（仅字体从镜像加载）。

- `index.html` — 页面结构
- `style.css` — 全部样式
- `app.js` — 核心工具与基础工具
- `tools-b.js` — 时间、生成器、开发辅助、图片工具
- `main.js` — 列表渲染、hash 路由与启动

## 本地运行

直接双击 `index.html`，或起一个静态服务：

```bash
python3 -m http.server 8000
```

## 部署

推到 `main` 分支后，`.github/workflows/pages.yml` 会自动发布到 GitHub Pages。
