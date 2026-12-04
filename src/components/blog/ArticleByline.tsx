import Link from 'next/link'
import type { LocalizedBlogPost } from '@/types/supabase'

export function ArticleByline({ post, lng }: { post: LocalizedBlogPost; lng: string }) {
  const author = post.meta_data?.author_name?.trim()
  const modified = post.updated_at || post.published_at
  const updatedLabel = lng === 'de' ? 'Zuletzt aktualisiert am' : lng === 'zh' ? '最近更新于' : 'Last updated on'
  return (
    <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-slate-600">
      {author ? <span>{author}</span> : (
        <Link href={`/${lng}/about-us#redaktion`} rel="author" className="font-medium text-sky-800 underline underline-offset-4">
          {lng === 'de' ? 'Redaktion von hello esims' : lng === 'zh' ? 'hello esims 编辑部' : 'hello esims editorial team'}
        </Link>
      )}
      {modified && (
        <span>{updatedLabel}{' '}
          <time dateTime={modified}>
            {new Intl.DateTimeFormat(lng, { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(new Date(modified))}
          </time>
        </span>
      )}
    </p>
  )
}
