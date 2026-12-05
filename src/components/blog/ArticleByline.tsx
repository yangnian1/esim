import Link from 'next/link'
import type { LocalizedBlogPost } from '@/types/supabase'

const labels = {
  de: { team: 'Redaktion von hello esims', published: 'Veröffentlicht am', updated: 'Zuletzt aktualisiert am' },
  en: { team: 'hello esims editorial team', published: 'Published on', updated: 'Last updated on' },
  zh: { team: 'hello esims 编辑部', published: '发布于', updated: '最近更新于' },
}

export function ArticleByline({ post, lng, inCard = false }: { post: LocalizedBlogPost; lng: string; inCard?: boolean }) {
  const copy = labels[lng as keyof typeof labels] ?? labels.en
  const author = post.meta_data?.author_name?.trim()
  const date = post.updated_at || post.published_at
  return (
    <p className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 text-slate-600 ${inCard ? 'text-xs' : 'mt-4 text-sm'}`}>
      {author || inCard ? <span>{author || copy.team}</span> : (
        <Link href={`/${lng}/about-us#redaktion`} rel="author" className="font-medium text-sky-800 underline underline-offset-4">
          {copy.team}
        </Link>
      )}
      {date && (
        <span>{post.updated_at ? copy.updated : copy.published}{' '}
          <time dateTime={date}>
            {new Intl.DateTimeFormat(lng, { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(new Date(date))}
          </time>
        </span>
      )}
    </p>
  )
}
