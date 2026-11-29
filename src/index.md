```@meta
Description = "Julia 官方文档编译器 Documenter.jl v1.20.0 静态网站基准实测子站（零外部 CDN 定制版）。"
```

# Documenter.jl 1.20 基准实测子站（Julia 官方文档编译器）

本子站（`page2401/documenter-jl`）由主仓库 `page2401.github.io/docs/` 的**标准 GitHub Flavored Markdown（GFM）母版**派生适配而来，用于实测科学计算与编程语言生态极具代表性的 **Julia 官方文档生成器 `Documenter.jl v1.20.0`（运行于 `Julia 1.11.5`）** 在严格零外部 CDN（`strictZeroCdn: true`）与同源子路径 `/documenter-jl/` 挂载下的真实表现。

## 锁定版本与技术栈档案

| 模块 / 组件 | 锁定版本 | 角色与实测说明 |
| :--- | :--- | :--- |
| `julia` | `1.11.5` | 官方预编译运行时，内置 `Markdown` 标准库（含 `!!! note` 缩进提示框与 ``` ``...`` ``` 数学语法） |
| `Documenter.jl` | `1.20.0` | Julia 生态标准文档引擎（`make.jl` + `MarkdownAST v0.1.3`），启用 `prerender = true` 在构建期静态生成 `.hljs-*` 词法高亮并直出 `search_index.js` |
| `katex` | `0.19.1` | 本地化注入 `katex.min.css`、`katex.min.js`、`auto-render.min.js` 及 20 个 `.woff2` 字体，取代默认的 `cdnjs` KaTeX `0.16.8` 外链 |
| `mermaid` | `12.3.0` | 本地客户端渲染 `flowchart TD`、`sequenceDiagram` 与 `stateDiagram-v2`，双向联动 `html[data-theme="dark"]` 与 `html.theme--documenter-dark` |

## 五大基准测试章节导航与核心实测发现

| 章节路径 | 测试维度 | `Documenter.jl 1.20.0` 派生适配实录 |
| :--- | :--- | :--- |
| [`01-annotations.md`](./01-annotations.md) | 专属标注与元数据 | **关键发现**：`Markdown` 标准库不剥离顶部 `---` YAML（首行变 `<hr>`、正文拼入 `<p>`、尾行变 `–-`），需改用原生 `@meta` 块；提示框采用 4 空格缩进 `!!! note` / `!!! tip` / `!!! warning` / `!!! danger`，折叠块采用 `@raw html` |
| [`02-diagrams.md`](./02-diagrams.md) | 流程图与时序图 | 正文三个 ````` ```mermaid ````` 代码块零改动保留，随 `documenter-light` / `documenter-dark` 主题实时切换配色 |
| [`03-math.md`](./03-math.md) | 数学公式排版 | **关键发现**：在 Julia Markdown 中 `$$...$$` 会被误判为 `:$` 字符串插值（`MarkdownAST.JuliaValue`），必须派生为双反引号行内公式 ``` ``...`` ``` 与 ````` ```math ````` 块级围栏 |
| [`04-directory/`](./04-directory/index.md) | 目录结构与路由取舍 | 由 `make.jl` 的 `pages = [...]` 显式编排嵌套目录树；原生支持相对 `.md` 链接并自动重写为 `prettyurls` 目录路由 |
| [`05-code-blocks.md`](./05-code-blocks.md) | 高阶代码块与语法高亮 | 启用 `Documenter.HTML(prerender = true)` 构建期离线预渲染 `ts` / `json` / `diff` / `bash` / `julia` 语法高亮，并审计 `search_index.js` 中英文离线检索 |
