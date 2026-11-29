```@meta
Description = "Documenter.jl 1.20 派生版：实测 @meta 元数据块、4 空格缩进 !!! 提示框、@raw html 折叠容器与 GFM Alerts 直通退化。"
```

# 01. 专属标注与元数据（Documenter.jl 1.20 实测）

不同静态网站生成器对“提示框 / 标注（Callouts / Admonitions）”和页面元数据的语法约定存在显著分歧。本文件由原始 GFM 母版派生至 **`Documenter.jl v1.20.0`（Julia `1.11.5`）**，直观呈现了 Julia 标准库 `Markdown` 解析器在元数据块、缩进式提示容器与 GFM 引用警报上的真实边界。

## 1. Frontmatter 元数据机制（实测发现：默认不剥离 YAML `---`）

母版顶部原本包含跨平台通用的 `title` 与 `description` 两行 YAML Frontmatter，但 `Documenter.jl` 底层调用的 Julia `Markdown` 标准库（`Documenter.mdparse`）**默认完全不识别 YAML `---` 头信息**：

- **实测 AST 现象**：若保留母版顶部的 `---\ntitle: "01. 专属标注与元数据"\ndescription: "..."\n---`，`Documenter.mdparse` 会把首行 `---` 解析为 `MarkdownAST.ThematicBreak()`（即 `<hr>` 水平分割线），将中间的键值文本合并进同一个 `<p>` 段落，并把结尾 `---` 按排版破折号规则转写为 En-dash 加连字符 `–-` 直接印在正文顶端！
- **原生派生方案**：在 `Documenter.jl` 中，页面标题自动提取自正文首个 `# 一级标题`（或在 `make.jl` 的 `pages` 数组中覆盖），而页面摘要等元数据则改用文件顶部的原生 ````` ```@meta ````` 块声明（构建后注入 `<meta name="description">`，且自动从正文与搜索索引中剔除）：

````markdown
```@meta
Description = "页面摘要说明..."
```
````

## 2. 标准提示语义块（派生为原生 `!!!` 四空格缩进容器）

Julia `Markdown` 标准库与 `Documenter.jl` 原生内置了 `!!! category "可选自定义标题"` 语法（支持 `note`、`info`、`tip`、`warning`、`danger`、`compat`、`todo` 等分类），容器内部正文需保持 **4 空格缩进**：

!!! note
    默认信息提示块：静态站点对比平台的每个子模块均独立维护 `main`（源码）与 `page`（构建产物）双分支，互不污染提交历史。

!!! tip "性能优化建议（自定义标题语义）"
    在派生到不同体系时，VitePress / VuePress 写作 `::: tip 性能优化建议`，Astro Starlight 写作 `:::tip[性能优化建议]`，而 `Documenter.jl` 则采用感叹号加双引号标题 `!!! tip "性能优化建议"` 配合 4 空格缩进。

!!! warning "版本边界注意"
    注意区分各派系关键字命名——VitePress 与 `Documenter.jl` 使用 `warning`，Starlight 使用 `caution`，Docsify 传统语法则使用 `!>`。

!!! danger "不可逆分支覆盖警告"
    自动化流水线在向 `page` 分支推送构建产物时会启用 `force_orphan: true`，切勿在 `page` 分支直接手工修改代码！

## 3. 可折叠详情容器（派生为 `@raw html` 原生 `<details>` 块）

`Documenter.jl` 默认对正文中的裸内联 HTML 标签做转义隔离，因此母版的 `<details>` 折叠块在派生时需包裹于原生 ````` ```@raw html ````` 围栏中（此外 `Documenter.jl` 亦支持 `!!! details "标题"` 缩进语法）：

```@raw html
<details>
<summary>点击展开查看母版折叠容器源码结构</summary>
```

```markdown
> [!TIP]
> 母版使用纯正 GFM 语法，在 GitHub 仓库网页端可直接原样渲染。
```

除了代码块，折叠容器内同样支持列表、表格与行内数学公式 ``f(x) = x^2 + 1``。

```@raw html
</details>
```

## 4. GitHub 风格引用警报（GFM Alerts）跨框架直通测试

以下三段在**所有派生子模块中均保持一字不改**，用于测试：如果不做任何方言改写、直接把母版 `.md` 丢进 `Documenter.jl v1.20.0`，由于 Julia `Markdown` 标准库未内置 GFM Alert 扩展，它们会退化为普通 `<blockquote>` 引用块并原样露出 `[!NOTE]` 等标记字符串：

> [!NOTE]
> 这是一段标准的 GitHub Flavored Markdown `[!NOTE]` 警报文本，用于检验各生成器对母版语法的零改造直通能力。

> [!IMPORTANT]
> 跨平台迁移 Markdown 文档时，是否原生兼容 `> [!IMPORTANT]` 与 `> [!WARNING]` 直接决定了母版文档的派生改造成本。

> [!CAUTION]
> 若目标生成器未内置 GFM Alert 解析器（如 VuePress v1、Starlight / SveltePress / Vocs 默认配置、MkDocs Material 未开扩展、Docsify v4 旧插件），上方标记会退化为普通引用块并原样露出 `[!CAUTION]` 字符串。
