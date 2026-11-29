```@meta
Description = "Documenter.jl 1.20 多级目录结构实测：通过 make.jl 的 pages 嵌套向量编排侧边栏并自动重写相对 .md 链接。"
```

# 04. 目录结构与路由取舍（Documenter.jl 编程式 `pages` 导航树实测）

本章节在 `src/04-directory/` 下完整保留了母版的多级嵌套子目录 `nested/`，用于检验 `Documenter.jl v1.20.0` 在处理首页命名、排序前缀与嵌套侧边栏时的工程契约：

1. **源码目录契约（`src/` + `make.jl`）**：`Documenter.jl` 默认读取 `src/` 目录下的 Markdown 文档，而左侧导航栏的层级、顺序与分组标题完全由 `make.jl` 中 `makedocs(pages = [...])` 的 Julia 嵌套 `Pair` 向量编程式定义（天然将仓库根目录 `README.md` 隔离在构建树之外）。
2. **相对 `.md` 链接与 `prettyurls = true` 自动重写**：
   - 正文内部可直接沿用母版标准的相对路径 Markdown 链接（如 `./nested/01-order-and-url.md` 与 `../index.md`）；
   - 在构建期，`Documenter.jl` 的交叉引用管线会将其校验为强类型 `Documenter.PageLink`（若目标文件缺失将直接报错阻断构建，彻底消灭死链），并在开启 `prettyurls = true` 时自动重写为干净目录路由 `nested/01-order-and-url/`。
3. **实测彩蛋：序号前缀标题覆盖陷阱（`Bad Markdown provided for page title`）**：在 `make.jl` 的 `pages` 中若直接编写 `"04. 目录结构与路由取舍" => [...]`，`HTMLWriter.pagetitle` 会调用 `Markdown.parse` 解析该字符串并将其误判为有序列表 `Markdown.List` 而抛错终止构建！因此带数字序号的分组名必须转义句点写作 `"04\\. 目录结构与路由取舍"`，或直接传入文件路径由引擎自动提取正文 `# 04. ...` 一级标题。

## 嵌套子文档入口

- [进入子文档 A：排序前缀与 URL 纯净度权衡](./nested/01-order-and-url.md)
- [进入子文档 B：多级子目录与侧边栏同步机制](./nested/02-sidebar-sync.md)
