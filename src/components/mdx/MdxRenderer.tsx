import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ReactNode } from 'react'
import { Figure } from '@/components/Figure'
import { HubCta } from '@/components/mdx/HubCta'
import { TurkeyPlansWidget } from '@/components/blog/TurkeyPlansWidget'
import { createSlugger } from '@/lib/markdown'

interface MdxRendererProps {
  source: string
  className?: string
  turkeyPlansLocale?: string
}

// MDX 组件映射（服务端组件）
function createMdxComponents(turkeyPlansLocale?: string) {
  const slugger = createSlugger()
  
  const getTextContent = (node: unknown): string => {
    if (typeof node === 'string') return node
    if (Array.isArray(node)) return node.map(getTextContent).join('')
    if (node && typeof node === 'object' && 'props' in node) {
      const props = (node as { props?: { children?: unknown } }).props
      return getTextContent(props?.children)
    }
    return ''
  }
  
  return {
    Figure,
    // 正文里可用的自定义组件。**必须用 JSX 语法**：<HubCta …/>、<TurkeyPlansWidget />。
    // 不要用 {{Name}} —— 在 MDX 里那是 JS 表达式（对象字面量），渲染会抛错；
    // 加反引号又会变成字面量代码块。历史内容里的 `{{TurkeyPlansWidget}}` 就是后者，
    // 结果组件从未出现过，页面上只显示一段代码文字。
    HubCta,
    TurkeyPlansWidget: ({ slugs, compare }: { slugs?: string; compare?: string }) =>
      turkeyPlansLocale ? <TurkeyPlansWidget lng={turkeyPlansLocale} slugs={slugs} compare={compare} /> : null,
    h2: ({ children, ...props }: any) => {
      const text = getTextContent(children)
      const id = slugger(text)
      return <h2 id={id} className="scroll-mt-24" {...props}>{children}</h2>
    },
    h3: ({ children, ...props }: any) => {
      const text = getTextContent(children)
      const id = slugger(text)
      return <h3 id={id} className="scroll-mt-24" {...props}>{children}</h3>
    },
    img: ({ ...props }: any) => (
      <img {...props} className="rounded-lg shadow-sm" loading="lazy" />
    ),
    a: ({ href, ...props }: any) => {
      const isExternal = href?.startsWith('http')
      return (
        <a
          {...props}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noreferrer' : undefined}
        />
      )
    },
  }
}

export async function MdxRenderer({ source, className, turkeyPlansLocale }: MdxRendererProps) {
  try {
    const mdxComponents = createMdxComponents(turkeyPlansLocale)

    // ⚠️ next-mdx-remote/rsc 的 MDXRemote 要的是**原始 Markdown 字符串**，它自己负责编译。
    // 不要先用 pages router 那套 API 预编译再传进来 —— 两套不能混。
    // 混用时 source 收到的是 { compiledSource, frontmatter, scope } 对象而不是字符串，
    // 结果既不抛错也渲染不出任何内容：正文静默变成空白，只剩目录和 FAQ。
    return (
      <div className={className}>
        <MDXRemote
          source={source}
          options={{
            parseFrontmatter: false,
            mdxOptions: { remarkPlugins: [remarkGfm] },
          }}
          components={mdxComponents}
        />
      </div>
    )
  } catch (error) {
    console.error('MDX compilation error:', error)
    return (
      <div className={className}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p className="font-semibold">MDX 渲染错误</p>
          <p className="text-sm mt-1">{error instanceof Error ? error.message : '未知错误'}</p>
        </div>
      </div>
    )
  }
}

