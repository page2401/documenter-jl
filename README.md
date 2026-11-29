# Documenter.jl 1.20 基准实测子站 (`page2401/documenter-jl`)

本仓库为 [page.2401.xyz](https://page.2401.xyz/) 静态网站生成器多版本基准对比平台的 **Julia 官方文档编译器 `Documenter.jl v1.20.0`** 独立派生子模块。

- **线上实测地址**：<https://page.2401.xyz/documenter-jl/>
- **核心引擎**：`Julia 1.11.5` + `Documenter.jl v1.20.0`（内置 `Markdown` stdlib + `MarkdownAST v0.1.3` + 构建期 `highlight.js` 预渲染）
- **本地零 CDN 扩展**：`katex@0.19.1`（含本地 `.woff2` 字体）+ `mermaid@12.3.0` + 离线原生 `search_index.js` 全文检索
- **构建命令**：`julia --project=. make.jl`（产物输出至 `build/`，推送到孤儿分支 `page`）
