using Documenter

include(joinpath(@__DIR__, "src", "BenchmarkLab.jl"))
using .BenchmarkLab

const BUILD_DIR = joinpath(@__DIR__, "build")
const HLJS_BUNDLE = joinpath(@__DIR__, "vendor", "highlight.bundle.js")

makedocs(
    sitename = "Documenter.jl Benchmark",
    authors = "page2401",
    remotes = nothing,
    modules = [BenchmarkLab],
    checkdocs = :none,
    build = "build",
    source = "src",
    format = Documenter.HTML(
        prettyurls = true,
        edit_link = nothing,
        repolink = "https://github.com/page2401/documenter-jl",
        analytics = "",
        lang = "zh-CN",
        warn_outdated = false,
        inventory_version = "1.0.0",
        prerender = true,
        highlightjs = HLJS_BUNDLE,
        assets = [
            "assets/vendor/katex.min.css",
            "assets/init.css",
            "assets/vendor/katex.min.js",
            "assets/vendor/auto-render.min.js",
            "assets/vendor/mermaid.min.js",
            "assets/documenter.js",
        ],
    ),
    pages = [
        "index.md",
        "01-annotations.md",
        "02-diagrams.md",
        "03-math.md",
        "04\\. 目录结构与路由取舍" => [
            "04-directory/index.md",
            "04-directory/nested/01-order-and-url.md",
            "04-directory/nested/02-sidebar-sync.md",
        ],
        "05-code-blocks.md",
    ],
)

"""
Post-process `build/` to guarantee `strictZeroCdn: true` and zero 404s when mounted
at `/` or any subpath such as `/documenter-jl/`:
1. Generate `build/siteinfo.js` (disabling multi-version selector cleanly) and `build/.nojekyll`.
2. Strip all default `cdnjs.cloudflare.com` and `fonts.googleapis.com` / `fonts.gstatic.com`
   `<link>` and `<script>` tags injected by `Documenter.HTMLWriter.render_head`.
3. Strip `../versions.js` `<script>` tag that would otherwise request outside `/documenter-jl/`.
"""
function enforce_strict_zero_cdn!(build_dir::AbstractString)
    Documenter.HTMLWriter.generate_siteinfo_file(build_dir, nothing)
    write(joinpath(build_dir, ".nojekyll"), "")

    cdn_link_re = r"<link\b[^>]*\bhref=\"https?://(?:cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)[^\"]*\"[^>]*/?>"i
    cdn_script_re = r"<script\b[^>]*\bsrc=\"https?://(?:cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)[^\"]*\"[^>]*>\s*</script>"i
    versions_script_re = r"<script\b[^>]*\bsrc=\"[^\"]*versions\.js\"[^>]*>\s*</script>"i
    cdn_import_re = r"@import\s+url\([\"']?https?://(?:cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)[^)]*\)\s*;?"i

    html_count = 0
    for (root, _, files) in walkdir(build_dir)
        for file in files
            path = joinpath(root, file)
            if endswith(file, ".html")
                raw = read(path, String)
                cleaned = replace(raw, cdn_link_re => "")
                cleaned = replace(cleaned, cdn_script_re => "")
                cleaned = replace(cleaned, versions_script_re => "")
                if cleaned != raw
                    write(path, cleaned)
                end
                if occursin(r"cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com"i, cleaned)
                    error("strictZeroCdn violation remaining in HTML file: $(path)")
                end
                html_count += 1
            elseif endswith(file, ".css")
                raw = read(path, String)
                cleaned = replace(raw, cdn_import_re => "")
                if cleaned != raw
                    write(path, cleaned)
                end
                if occursin(r"cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com"i, cleaned)
                    error("strictZeroCdn violation remaining in CSS file: $(path)")
                end
            elseif endswith(file, ".js") && file != "search_index.js"
                raw = read(path, String)
                if occursin(r"cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com"i, raw)
                    error("strictZeroCdn violation remaining in JS file: $(path)")
                end
            end
        end
    end
    @info "strictZeroCdn post-processing complete" html_files = html_count build_dir = build_dir
end

enforce_strict_zero_cdn!(BUILD_DIR)
