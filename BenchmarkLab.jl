module BenchmarkLab

export RouteContext, resolve_route, GaussianCurve

"""
    RouteContext(base_path::String, slug::String, clean_urls::Bool)

跨框架静态路由归一化上下文结构体，供 `Documenter.jl` 的 `@docs` 指令自动提取类型签名与文档。
"""
struct RouteContext
    base_path::String
    slug::String
    clean_urls::Bool
end

"""
    resolve_route(ctx::RouteContext) -> String

将章节 `slug` 按 `clean_urls` 策略拼接到子路径前缀 `base_path` 下，消除首尾多余斜杠。
"""
function resolve_route(ctx::RouteContext)::String
    prefix = endswith(ctx.base_path, "/") ? ctx.base_path : string(ctx.base_path, "/")
    normalized = strip(ctx.slug, '/')
    if isempty(normalized) || normalized == "index"
        return prefix
    end
    return ctx.clean_urls ? string(prefix, normalized, "/") : string(prefix, normalized, ".html")
end

"""
    GaussianCurve(samples::Int = 120)

利用 Julia 原生多方法分派 (`Base.show(::IO, ::MIME"image/svg+xml", ...)`) 在 `Documenter.jl`
构建期 (`@example`) 直接向 HTML 输出零外部依赖的内联高斯核曲线矢量图。
"""
struct GaussianCurve
    samples::Int
end

function Base.show(io::IO, ::MIME"image/svg+xml", g::GaussianCurve)
    w, h = 600.0, 210.0
    pad_l, pad_r, pad_t, pad_b = 44.0, 20.0, 20.0, 32.0
    pw, ph = w - pad_l - pad_r, h - pad_t - pad_b
    sx(x) = pad_l + ((x + 3.2) / 6.4) * pw
    sy(y) = pad_t + (1.0 - y / 1.08) * ph

    pts = String[]
    for i in 0:g.samples
        x = -3.2 + 6.4 * (i / g.samples)
        y = exp(-x^2)
        push!(pts, string(round(sx(x); digits = 1), ",", round(sy(y); digits = 1)))
    end
    poly = join(pts, " ")
    y0 = round(sy(0.0); digits = 1)
    area = string(round(sx(-3.2); digits = 1), ",", y0, " ", poly, " ", round(sx(3.2); digits = 1), ",", y0)

    write(
        io,
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 210" width="100%" style="max-width:600px;height:auto;display:block;margin:0.5rem auto;">""" *
        """<line x1="$(pad_l)" y1="$(y0)" x2="$(w - pad_r)" y2="$(y0)" stroke="#94a3b8" stroke-width="1.2"/>""" *
        """<polygon points="$(area)" fill="#0f766e" fill-opacity="0.18"/>""" *
        """<polyline fill="none" stroke="#0f766e" stroke-width="2.5" points="$(poly)"/>""" *
        """<circle cx="$(round(sx(0.0); digits=1))" cy="$(round(sy(1.0); digits=1))" r="4" fill="#c2410c"/>""" *
        """<text x="$(round(sx(0.18); digits=1))" y="$(round(sy(1.0) + 4.0; digits=1))" font-size="12" font-family="ui-monospace, monospace" fill="#0f766e">Julia 1.11 @example MIME svg: Area = √π ≈ $(round(sqrt(pi); digits=6))</text>""" *
        """</svg>""",
    )
end

end # module
