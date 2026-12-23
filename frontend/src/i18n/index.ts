import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import azLogin from './az/login.json'
import azManager from './az/manager.json'
import azClient from './az/client.json'

import enLogin from './en/login.json'
import enManager from './en/manager.json'
import enClient from './en/client.json'

const saved = localStorage.getItem('konsis_lang')

i18n.use(initReactI18next).init({
  resources: {
    az: { login: azLogin, manager: azManager, client: azClient },
    en: { login: enLogin, manager: enManager, client: enClient },
  },
  lng: saved || 'az',
  fallbackLng: 'az',
  ns: ['login', 'manager', 'client'],
  defaultNS: 'login',
  interpolation: { escapeValue: false },
})

export default i18n