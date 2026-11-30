```@meta
Description = "Documenter.jl 1.20 代码块实测：测试 prerender 构建期离线 highlight.js 预渲染、Diff 着色、多语言命令组与 search_index.js 全文检索审计。"
```

# 05. 高阶代码块与语法高亮（Documenter.jl 构建期 `prerender` 实测）

技术文档中超过 40% 的篇幅由代码块构成，但标准 CommonMark / GitHub Flavored Markdown **仅定义了围栏语言标识（````` ```ts `````）**，并未定义文件名标题栏、指定行高亮、带语法着色的行级 Diff 以及多语言 Tab 代码组。

在 **`Documenter.jl v1.20.0`** 中，默认配置会在客户端通过 RequireJS 从 `cdnjs` 动态拉取 `highlight.js`；而本子站启用了原生高阶选项 **`Documenter.HTML(prerender = true, highlightjs = ...)`**，在 Julia 构建期直接调用本地 `highlight.js@11.8.0`（含 `julia` / `julia-repl` / `ts` / `json` / `diff` / `bash` 语法包）将静态 `<span class="hljs-*">` 词法标记直出至 HTML，实现**客户端高亮 JS 零体积与零外部 CDN 请求**！

## 1. 代码块文件名标题栏与基础语法高亮

沿用母版在代码块上方以粗体路径标注文件名，展示路由解析函数 `formatDocRoute`（别名 `resolveRoute`）的静态 TypeScript 词法高亮：

**`scripts/resolve-route.ts`**

```ts
export interface RouteContext {
  basePath: string
  slug: string
  cleanUrls: boolean
}

export function formatDocRoute(ctx: RouteContext): string {
  const prefix = ctx.basePath.endsWith('/') ? ctx.basePath : `${ctx.basePath}/`
  const normalized = ctx.slug.replace(/^\/+|\/+$/g, '')
  if (!normalized || normalized === 'index') return prefix
  return ctx.cleanUrls ? `${prefix}${normalized}/` : `${prefix}${normalized}.html`
}

export const resolveRoute = formatDocRoute
```

## 2. 关键行聚焦与基准配置审计（JSON 词法高亮）

`Documenter.jl` 原生不解析 `{3,7-9}` 行高亮修饰符，但其内置主题样式表（`documenter-light.css` / `documenter-dark.css` 及四套 Catppuccin 主题）均内置完整的 `.hljs-*` 语义色板，完美涵盖 `strictZeroCdn`、`katex`（数学公式引擎）与 `mermaid`（流程图引擎）等核心配置项：

```json
{
  "id": "ssg-benchmark",
  "routeStyle": "clean",
  "strictZeroCdn": true,
  "markdown": {
    "mathEngine": "katex",
    "diagramEngine": "mermaid",
    "lineHighlight": true,
    "codeTransformers": ["diff", "focus"]
  }
}
```

## 3. 代码增删对比着色（Diff Highlighting）

通过构建期 `highlight.js` 的 `diff` 语法包，`-` 删除行与 `+` 新增行被静态编译为 `.hljs-deletion` 与 `.hljs-addition`：

```diff
 export function mountSubsite(baseDir: string, subPath: string): string | null {
-  const cleanRel = decodeURIComponent(subPath).replace(/\.\./g, '')
-  return `${baseDir}/${cleanRel}`
+  const resolvedBase = path.resolve(baseDir)
+  const target = path.resolve(resolvedBase, decodeURIComponent(subPath).replace(/^\/+/, ''))
+  return target.startsWith(`${resolvedBase}${path.sep}`) ? target : null
 }
```

## 4. 多语言运行时命令组（含 Julia `Documenter.jl` 与 `.nojekyll`）

面对跨语言工具链构建说明，以下平铺展示 **Julia (`Project.toml` + `make.jl`)** 与母版四大运行时的标准构建流水线（产出一律写入 `.nojekyll` / `nojekyll` 空标记文件以防 GitHub Pages 过滤下划线与点文件）：

- **Julia 1.11 (`Project.toml` + `make.jl` · 当前子站)**

```julia
using Pkg
Pkg.instantiate()
include("make.jl") # 输出至 build/ 并生成 build/.nojekyll (nojekyll)
```

- **Node.js (`package.json`)**

```bash
npm ci && npm run build
```

- **Deno 2 (`deno.json`)**

```bash
deno task build
```

- **Python (`requirements.txt`)**

```bash
pip install -r requirements.txt && sphinx-build -b dirhtml . _build/dirhtml
```

- **Ruby (`Gemfile`)**

```bash
bundle install && bundle exec jekyll build
```

## 5. Documenter.jl 核心科研杀手锏：`@docs` 自动 API 提取、`@repl` 与 `@example` 构建期实时求值

与仅把代码当作静态字符串着色的常规 Markdown 引擎不同，`Documenter.jl` 在运行 `make.jl` 时直接处于真实的 **Julia 1.11 运行时进程**内，天然拥有三大动态编译能力：

### 5.1 `@docs` 模块类型签名与 Docstring 自动提取

直接反射读取 `src/BenchmarkLab.jl` 中的结构体与多重分派方法签名（若函数重命名或签名失配，构建期即刻报错拦截）：

```@docs
Main.BenchmarkLab.RouteContext
Main.BenchmarkLab.resolve_route
```

### 5.2 `@repl` 构建期交互式求值（自动捕获 `julia>` 提示符与返回值）

无需手抄终端输出，`@repl` 在隔离模块沙箱中逐行执行 Julia 表达式并捕获中点黎曼积分逼近 $\sqrt{\pi}$ 的真实精度：

```@repl gaussian
using Main.BenchmarkLab
resolve_route(RouteContext("/documenter-jl", "05-code-blocks", true))
exact = sqrt(pi)
dx = 8.0 / 32; approx = sum(exp(-(-4.0 + (i - 0.5) * dx)^2) * dx for i in 1:32)
abs(approx - exact)
```

### 5.3 `@example` 多媒体分派（`MIME"image/svg+xml"` 构建期直出矢量曲线）

当代码块最后一个表达式支持 `Base.show(io, MIME"image/svg+xml", obj)` 时，`Documenter.jl` 会自动调用多媒体渲染协议，将计算生成的高斯钟形曲线 `<svg>` 直接内嵌到静态 HTML 中（100% 零外部依赖、零客户端绘图 JS）：

```@example gaussian
GaussianCurve(120)
```

## 6. 底层高亮引擎与 `search_index.js` 离线全文搜索实测小结

1. **构建期 `prerender` 高亮对比**：相比默认客户端异步加载 `cdnjs` 的 `highlight.js`，开启 `Documenter.HTML(prerender = true)` 后代码块在 HTML 落盘时即完成静态分词，切换 `documenter-light`、`documenter-dark` 与 `catppuccin-*` 六套内置主题时零闪烁切换配色。
2. **原生 `search_index.js` 离线全文检索发现**：`Documenter.jl` 构建期自动按章节锚点切分全站文档，生成纯静态 `build/search_index.js`（全局变量 `documenterSearchIndex = {"docs": [...]}`，完整收录 `resolveRoute`、`strictZeroCdn`、`nojekyll`、`katex`、`mermaid`、`数学公式`、`代码块` 等中英文正文与代码词条）。值得记录的真实工程细节是：上游 `Documenter.jl v1.20.0` 默认前端 `search.js` 不仅在 Web Worker 中通过 `importScripts` 拉取远程 `cdnjs` 的 `minisearch` 包，且其 `processTerm` 正则 `[^a-zA-Z0-9@!+\-/*^&%|<>._=:]+` 会把纯中文查询词（如 `数学公式`、`代码块`）剥离为空串！本子站通过本地零外链搜索适配器直接读取原生 `search_index.js`，一举实现零 CDN 依赖与中英文双语即时检索。
