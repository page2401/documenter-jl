```@meta
Description = "嵌套子页 B：测试 Documenter.jl make.jl 显式导航注册与孤岛页防护。"
```

# 嵌套子页 B：多级子目录与侧边栏同步机制

与基于文件系统自动扫描的生成器不同，`Documenter.jl` 采用 `make.jl` 中 `pages = ["04. 目录结构与路由取舍" => ["04-directory/index.md", "04-directory/nested/01-order-and-url.md", "04-directory/nested/02-sidebar-sync.md"]]` 显式注册机制：无需在文档目录内散落 `_category_.json` 或 `_sidebar.md`，即可自由命名中文分组标题并精确控制嵌套顺序。

- [返回上一篇：《嵌套子页 A：排序前缀与 URL 纯净度权衡》](./01-order-and-url.md)
- [返回《04. 目录结构与路由取舍》](../index.md)
