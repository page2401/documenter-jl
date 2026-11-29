```@meta
Description = "Documenter.jl 1.20 数学公式实测：采用 Julia 原生双反引号 ``...`` 与 ```math 围栏规避 \$ 字符串插值冲突，配合本地 KaTeX 0.19.1 渲染。"
```

# 03. 数学公式排版（Documenter.jl 双反引号与 `math` 围栏实测）

母版采用通用的 `$...$` 行内定界符与 `$$...$$` 块级定界符；但在派生至 **`Documenter.jl v1.20.0`** 时，由于 Julia 语言在文档字符串（Docstrings）中用 `$var` / `$(expr)` 表示 **Julia 值插值（Interpolation）**，若原样保留块级 `$$...$$`，`Documenter.mdparse` 会将其误判为 `MarkdownAST.JuliaValue(nothing, :$)`（抛出 `Unexpected Julia interpolation in the Markdown` 警告并吞掉公式换行）！

因此，`Documenter.jl` 官方规定使用**双反引号 ``` ``...`` ``` 表示行内公式**（编译为 `<span>$...$</span>`），使用 **````` ```math ... ``` ````` 围栏代码块表示块级公式**（编译为 `<p class="math-container">\[...\]</p>`），再由本子站本地化的 **KaTeX `0.19.1` + 本地 `.woff2` 字体**完成零外链排版。

## 1. 行内公式与中英文混排基线对齐

考察重点：双反引号行内公式在中文字号下的缩放比例、上下标是否撑乱行高，以及分数与根号在行内的紧凑度。

- 质能方程 ``E = mc^2`` 与欧拉恒等式 ``e^{i\pi} + 1 = 0`` 嵌入在连续中文段落中的视觉基线表现。
- 归并排序的平均时间复杂度为 ``\mathcal{O}(n \log n)``，而空间复杂度为 ``\Theta(n)``；当输入规模满足 ``n \ge 2^{16}`` 时，常数因子差异显著。
- 贝叶斯条件概率公式行内排印：``P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}``，以及带根号的欧氏距离 ``d(\mathbf{x}, \mathbf{y}) = \sqrt{\sum_{i=1}^{n}(x_i - y_i)^2}``。

## 2. 多行等式对齐推导（`aligned` 环境）

测试 ````` ```math ````` 围栏内 `\begin{aligned} ... \end{aligned}` 多行对齐、积分算子与括号自动缩放 `\left( ... \right)`：

```math
\begin{aligned}
I^2 &= \left( \int_{-\infty}^{+\infty} e^{-x^2}\,\mathrm{d}x \right) \left( \int_{-\infty}^{+\infty} e^{-y^2}\,\mathrm{d}y \right) \\
    &= \iint_{\mathbb{R}^2} e^{-(x^2 + y^2)}\,\mathrm{d}x\,\mathrm{d}y \\
    &= \int_{0}^{2\pi} \int_{0}^{+\infty} e^{-r^2} r\,\mathrm{d}r\,\mathrm{d}\theta \\
    &= 2\pi \cdot \left[ -\frac{1}{2} e^{-r^2} \right]_{0}^{+\infty} = \pi \implies I = \sqrt{\pi}
\end{aligned}
```

## 3. 矩阵运算与注意力机制（`bmatrix` 环境）

测试缩放点积注意力公式及矩阵乘法排版：

```math
\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
```

```math
\mathbf{J}_{\mathbf{f}}(\mathbf{x}) =
\begin{bmatrix}
\dfrac{\partial f_1}{\partial x_1} & \dfrac{\partial f_1}{\partial x_2} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\[6pt]
\dfrac{\partial f_2}{\partial x_1} & \dfrac{\partial f_2}{\partial x_2} & \cdots & \dfrac{\partial f_2}{\partial x_n} \\[4pt]
\vdots & \vdots & \ddots & \vdots \\[4pt]
\dfrac{\partial f_m}{\partial x_1} & \dfrac{\partial f_m}{\partial x_2} & \cdots & \dfrac{\partial f_m}{\partial x_n}
\end{bmatrix}
```

## 4. 分段函数与优化目标（`cases` 环境）

测试 Huber Loss 分段函数与花括号对齐：

```math
\mathcal{L}_{\delta}(y, \hat{y}) =
\begin{cases}
\dfrac{1}{2}(y - \hat{y})^2, & \text{if } |y - \hat{y}| \le \delta, \\[8pt]
\delta \cdot \left(|y - \hat{y}| - \dfrac{1}{2}\delta\right), & \text{otherwise.}
\end{cases}
```

## 5. 字面量美元符号 `\$` 转义边界测试

在 `Documenter.jl` 中，正文若出现未转义的 `$` 会触发 Julia 插值解析警告，而使用 `\$` 转义后，`HTMLWriter` 会贴心地将其单独包裹为 `<span>$</span>` 节点以防客户端 KaTeX 误匹配！例如同一段落出现两个价格数字（基础套餐 \$29/月 与专业版 \$99/月）时可安全直出字面量美元号；而在反引号代码片段中编写环境变量 `$HOME` 或 `awk '{print $1}'` 则原样保留，无需反斜杠转义。
