import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, setLocale } from '@/i18n'
import en from '@/locales/en.json'
import ptBR from '@/locales/pt-BR.json'
import api from '@/services/api'
import VideoCard from '@/components/VideoCard.vue'
import VideosView from '@/views/VideosView.vue'

const category = { id: 7, name: 'Drama' }
const video = {
  id: 3,
  title: 'A film',
  description: 'About',
  url: 'https://youtu.be/m8e-FF8MsqU',
  categoryId: 7,
  category,
}

const render = (component, options = {}) =>
  mount(component, {
    global: { plugins: [createPinia(), i18n] },
    attachTo: document.body,
    ...options,
  })
const button = (wrapper, label) =>
  wrapper.findAll('button').find((item) => (item.attributes('aria-label') ?? item.text()) === label)

beforeEach(() => {
  setLocale('en')
  document.body.innerHTML = ''
  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data: url === '/videos' ? [video] : [category],
    headers: {},
  }))
})

describe('managing videos', () => {
  it('updates the video being edited instead of creating a copy', async () => {
    const put = vi.spyOn(api, 'put').mockResolvedValue({})
    const post = vi.spyOn(api, 'post').mockResolvedValue({})
    const wrapper = render(VideosView)
    await flushPromises()

    await button(wrapper, 'Edit A film').trigger('click')
    await wrapper.find('dialog input').setValue('Renamed')
    await wrapper.find('dialog form').trigger('submit')
    await flushPromises()

    expect(put).toHaveBeenCalledWith('/videos/3', {
      title: 'Renamed',
      description: 'About',
      url: video.url,
      categoryId: 7,
    })
    expect(post).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Video saved.')
    expect(wrapper.find('dialog').exists()).toBe(false)
  })

  it('asks before deleting and keeps the dialog open on failure', async () => {
    const remove = vi
      .spyOn(api, 'delete')
      .mockRejectedValue({ response: { data: { code: 'NOT_FOUND' } } })
    const wrapper = render(VideosView)
    await flushPromises()

    await button(wrapper, 'Delete A film').trigger('click')
    expect(remove).not.toHaveBeenCalled()

    await button(wrapper, 'Delete').trigger('click')
    await flushPromises()

    expect(remove).toHaveBeenCalledWith('/videos/3')
    expect(wrapper.find('dialog').text()).toContain('This item no longer exists.')
  })

  it('offers a retry when the list cannot be loaded', async () => {
    api.get.mockRejectedValue({})
    const wrapper = render(VideosView)
    await flushPromises()

    expect(wrapper.text()).toContain('We could not reach the server')
    expect(button(wrapper, 'Try again')).toBeTruthy()
  })
})

describe('VideoCard', () => {
  it('only loads the player after a click', async () => {
    const wrapper = render(VideoCard, { props: { video } })
    expect(wrapper.find('iframe').exists()).toBe(false)

    await button(wrapper, 'Play A film').trigger('click')
    expect(wrapper.find('iframe').attributes('src')).toContain(
      'youtube-nocookie.com/embed/m8e-FF8MsqU',
    )
  })

  it('never links to an unsafe address', () => {
    const wrapper = render(VideoCard, {
      props: { video: { ...video, url: 'javascript:alert(1)' } },
    })
    expect(wrapper.find('a').exists()).toBe(false)
  })
})

describe('translations', () => {
  it('have the same keys in every language', () => {
    const keys = (value, prefix = '') =>
      Object.entries(value).flatMap(([key, child]) =>
        typeof child === 'object' ? keys(child, `${prefix}${key}.`) : `${prefix}${key}`,
      )

    expect(keys(ptBR).sort()).toEqual(keys(en).sort())
  })
})
