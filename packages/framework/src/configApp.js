import componets, { rest } from "@amix/components"
import utils from './utils/index'
import config from './lib/config'
import profile from './../profile'
import { cache, listener } from "@amix/tools";
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn.js';
import 'dayjs/locale/en.js';

import { useAppStore } from './stores/app';
import { I18N } from '@amix/tools'
import { previewDocument,previewDocumentOnModal } from "./utils/functions";

function getEnvConfig() {
  if (process.env.NODE_ENV === 'production' && process.env.INJECT && process.env.INJECT.vueAppEnv) {
    let env = process.env.INJECT.vueAppEnv
    if (env) {
      return import(`../../framework/global.${env}.json`)
    }
    return {}
  } else {
    return import(`../../framework/global.stg2.json`)
  }
}

function configApp(app) {
  const store = useAppStore();
  app.config.globalProperties.$envConfig = getEnvConfig()
  app.config.globalProperties.$rest = rest
  app.config.globalProperties.$get = rest.get
  app.config.globalProperties.$post = rest.post
  app.config.globalProperties.$config = config
  app.config.globalProperties.$profile = profile
  app.config.globalProperties.$utils = utils
  app.config.globalProperties.$cache = cache
  app.config.globalProperties.$listener = listener
  app.config.globalProperties.$previewDocument = previewDocument
  app.config.globalProperties.$previewDocumentOnModal = previewDocumentOnModal

  if (store?.globalProperties) {
    Object.keys(store.globalProperties).map(key => {
      app.config.globalProperties[key] = store.globalProperties[key]
    })
  }
  I18N.lang === 'zhCN' ? dayjs.locale('zh-cn') : dayjs.locale('en')
  app.config.globalProperties.$dayjs = dayjs
  window.baseUrl = config.baseUrl
  app.use(componets)
  rest.initAxios()
}

export default configApp
