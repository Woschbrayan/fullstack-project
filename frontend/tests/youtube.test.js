import { describe, expect, it } from 'vitest'
import { youtubeId } from '@/lib/youtube'

describe('youtubeId', () => {
  it.each([
    'https://www.youtube.com/watch?v=m8e-FF8MsqU',
    'https://www.youtube.com/watch?list=x&v=m8e-FF8MsqU&t=10',
    'https://m.youtube.com/watch?v=m8e-FF8MsqU',
    'https://youtu.be/m8e-FF8MsqU?t=3',
    'https://www.youtube.com/embed/m8e-FF8MsqU',
    'https://www.youtube.com/shorts/m8e-FF8MsqU',
  ])('reads %s', (url) => {
    expect(youtubeId(url)).toBe('m8e-FF8MsqU')
  })

  it.each([
    '',
    'not a url',
    'https://vimeo.com/123456',
    'https://youtube.com.evil.test/watch?v=m8e-FF8MsqU',
    'https://www.youtube.com/watch?v="><script>',
  ])('ignores %s', (url) => {
    expect(youtubeId(url)).toBeNull()
  })
})
