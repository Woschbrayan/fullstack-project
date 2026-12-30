import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

const STORAGE_KEY = 'locale'
export const LOCALES = ['pt-BR', 'en']

function initialLocale() {
  const saved = localStorage.getItem(STORAGE_KEY)

  if (LOCALES.includes(saved)) {
    return saved
  }

  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'en',
  messages: { en, 'pt-BR': ptBR },
})

export function setLocale(locale) {
  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
  document.documentElement.lang = locale
}

document.documentElement.lang = i18n.global.locale.value
