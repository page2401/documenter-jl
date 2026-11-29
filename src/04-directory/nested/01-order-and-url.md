```@meta
Description = "嵌套子页 A：测试 Documenter.jl 下 01- 排序前缀与 prettyurls 目录路由。"
```

# 嵌套子页 A：排序前缀与 URL 纯净度权衡

在目录 `src/04-directory/nested/` 中，文件名保留母版 `01-order-and-url.md` 以保证在 Git 与代码编辑器中按阅读先后顺序排列。`Documenter.jl` 在开启 `prettyurls = true` 后将其编译为 `build/04-directory/nested/01-order-and-url/index.html`，同时将下方相对 `.md` 互链精准转换为跨层级相对 URL。

- [返回《04. 目录结构与路由取舍》](../index.md)
- [下一篇：《嵌套子页 B：多级子目录与侧边栏同步机制》](./02-sidebar-sync.md)
