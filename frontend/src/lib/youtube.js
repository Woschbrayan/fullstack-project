const ID = /^[\w-]{6,20}$/

/** Extracts the video ID from the usual YouTube URL formats, or null. */
export function youtubeId(url) {
  let parsed

  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  const host = parsed.hostname.replace(/^(www|m)\./, '')
  const [first, second] = parsed.pathname.split('/').filter(Boolean)
  let id = null

  if (host === 'youtu.be') {
    id = first
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = ['embed', 'shorts', 'live'].includes(first) ? second : parsed.searchParams.get('v')
  }

  return ID.test(id ?? '') ? id : null
}
