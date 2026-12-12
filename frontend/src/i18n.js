import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './locales/fr.json'
import ar from './locales/ar.json'
import en from './locales/en.json'

const savedLang = localStorage.getItem('genzpath_lang') || 'fr'

function applyDocumentDirection(lng) {
  const isRtl = lng === 'ar'
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
  document.documentElement.lang = lng
}

applyDocumentDirection(savedLang)

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      ar: { translation: ar },
      en: { translation: en },
    },
    lng: savedLang,
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
  })

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('genzpath_lang', lng)
  applyDocumentDirection(lng)
})

export default i18n
