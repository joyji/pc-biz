<!--
 * @Author: rhuang
 * @Date: 2022-02-14 16:35:46
 * @LastEditTime: 2023-12-07 14:08:48
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->

<template>
  <!-- <ErrorPage v-if="store.error" :getLocationURL="getLocationURL" /> -->
  <a-watermark :content="`${cache.getUser().name}（${cache.getUser().code}）`" v-if="waterMark">
    <component :is='_menuPage' />
  </a-watermark>
  <component v-else :is='_menuPage'></component>
</template>
<script lang='jsx' setup>
import { getI18nResource, getUserBehaviors, getUserMenuList, getUserPermissions } from '@/lib/base'
import {waterMark} from '../../../profile.json'
import { GlobalConfig, Modal, Spin } from "@amix/components"
import NavTree from './components/navtree'
import NavMega from './components/megamenu'
import FlexTabs from './components/flextabs'
import { ConfigProvider } from 'ant-design-vue'
import PersonalManager from './NavbarComponents/personalmanager'
import ComposeCom from './ComposeCom'
import { cache, colorFuncs, I18N } from '@amix/tools'
import { updateLangData } from '@/lib/i18n'
import { flatToTree, removeLevelMore, removeSurround ,reCoverSurround} from '@/lib/menutransform'
import { useRoute } from 'vue-router'
import { getCurrentInstance, onUnmounted, provide, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import HotKeys from './hotkeys/index.vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN.js';
import en from 'ant-design-vue/es/locale/en_US.js';
import NoPermit from '../../../public/img/png/nopermit.png'

const { colorHSL } = colorFuncs
const _this = getCurrentInstance().proxy;
const props = defineProps({})
const state = reactive({
  nopermit:false
})
const store = useAppStore()
const attrs = useAttrs()
const pageStyle = _this.$config.surface.defaultOptions.pageStyle
const route = useRoute()

provide('permissions', computed(() => store.permissions))
provide('theme', computed(() => _getBgTheme(store.themeBgColorB)))
const configMenuWidth = parseInt(_this.$config.surface.defaultOptions.menuWidth) + 15

onMounted(() => {
  const { layout, skin, openModal } = _this.$config.surface.defaultOptions
  const { enableOpenModal } = _this.$config.surface.switcher
  const hash = window.location.hash
  let paramStr = ''
  let param = {}
  window.baseUrl = _this.$config.baseUrl
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {

    // console.log('浏览器参数异常', e)
  }
  getAllowUploadFileType()
  if (!param.noMenu) {
    const promiseArr = [getUserMenuList(), getUserPermissions()]
    if (_this.$profile.codeInternationalization) {
      promiseArr.push(getI18nResource())
    }
    Promise.all(promiseArr)
      .then(res => {
        if(Array.isArray(res[0])&&res[0].length===0){
          state.nopermit = true
          return
        }
        store.allMenuList = res[0];

        let newLangData = ''
        if (_this.$profile.codeInternationalization) {
          for (const key in res[2]) {
            res[2][key] = JSON.parse(res[2][key])
          }
          newLangData = updateLangData(res[2]) // 合并国际化数据
        } else {
          newLangData = updateLangData() // 不使用国际化数据
        }
        const { menu = [] } = newLangData
        const _menu = menu
        // 处理菜单数据
        const i18nMenuData = (res[0] || []).map(m => ({
          ...m,
          name: _menu[m.i18nCode] || m.name
        }))
        const childData = removeLevelMore(flatToTree(i18nMenuData).data)


        // 检验是否有菜单权限
        const menuList = removeSurround(childData)
        checkPermit(menuList)
        store.menuList = menuList
        const dataSource = removeLevelMore(flatToTree(reCoverSurround(menuList)).data)
        store.menuMount(dataSource)
        cache.setItem('menu', menuList)

        const menuId = JSON.parse(cache.getItem('menuId'))
        const mySkinLayout = 'megaMenu'
        const primaryColor = "#0F56D5"

        const myPageType = 'tabs'
        ConfigProvider.config({
          theme: {
            primaryColor: primaryColor,
            primaryBg: '#ffffff',
          }
        })
        const color = colorHSL(primaryColor)
        document.documentElement.style.setProperty('--themeColor', primaryColor);
        document.documentElement.style.setProperty('--hoverColor', color[1]);
        document.documentElement.style.setProperty('--selectedColor', color[4]);
        cache.setItem('pageType', myPageType)

        // 防止两种context的写法冲突，此处暂时还是将权限信息放置内存
        cache.setCache('permissions', res[1] || [])

        store.menuType = mySkinLayout
        store.themeColor = primaryColor
        store.themeColorB = 'itemDefault'
        store.themeBgColor = '#ffffff'
        store.themeBgColorB = 'item10'
        store.pageType = myPageType
        store.menuWidth = _initMenuWidth(mySkinLayout)
        store.status = true
        store.langData = newLangData
        if (menuId && menuId.length > 0) {
          const child = childData.filter(item => item.id === menuId[0])
          const childArray = child.length>0&&child[0].children
          store.permissions = res[1] || []
          store.treeData = childArray || []
          store.treeState = childArray ? '' : 'none'
        } else {
          cache.setItem('menuId', [])
        }
        //缓存码值
        storeDict()
      })
      .catch((err) => {
        if (err === 'error') {
          // cache.clear();
          // window.location.reload();
        } else if (err.message === 'noPermit') {
          Modal.error({
            title: langData.base.lib.rest.sessionInvalid.title,
            content: langData.base.lib.rest.sessionInvalid.content,
            onOk: () => {
              // cache.clear();
              // window.location.reload();
            }
          })
        } else {
          store.menuMount([])
          store.menuType = 'megaMenu'
          store.menuWidth = configMenuWidth || 265
        }
      })
    // 添加路由
  }
  window.addEventListener('unhandledrejection',(event)=>{
    console.error(event.reason);
    _this.$closeLoading&&_this.$closeLoading()
  })
})
onUnmounted(()=>{
  window.removeEventListener('unhandledrejection')
})
onErrorCaptured(() => {
  store.error = true
})
const getAllowUploadFileType = () =>{
  _this.$rest.post('/param/getParamDTO',{
    paramCode:'SystemConfig'
  },undefined,'config').then(res=>{
    if(res.code==='00000000'){
     _this.$cache.setItem('customDocumentSuffix',res?.data?.itemMap?.AllowUploadFileType?.value)
     _this.$cache.setItem('SkipDetectorUsers',res?.data?.itemMap?.SkipDetectorUsers?.value)

    }
  })
}

const storeDict = () =>{
 _this.$rest.get(`/dict/getDictTree/District`,{},{},'config').then(res=>{
    if(res.code==='00000000'){
      cache.setCache('District',res.data);
    }
  })
}
const checkPermit = (menu) => {
  const url = window.location.hash.split('?')[0].substr(1).substr(1)
  const _search = window.location.hash.split('?')[1]
  const _usr = cache.getUser()
  if (_search) {
    const _param = decodeURIComponent(atob(_search))
    const properties = JSON.parse(_param)
    // console.log(properties,'prope');

    if(properties.noMenu){
      return undefined
    }
    if (properties.__pathname === url && properties.__usrid === _usr.id) {
      return undefined
    } else {
      throw new Error('noPermit')
    }
  }
  const urlList = []
  buildUrlList(menu, urlList)
  if (url && !urlList.includes(url)) {
    throw new Error('noPermit')
  }
}

const buildUrlList = (data, urlList) => {
  data.forEach((item) => {
    if (item.children) {
      buildUrlList(item.children, urlList)
    } else {
      urlList.push(item.url)
    }
  })
}

const _getModel = (defaultConfig) => {
  let model = 'tabs'
  if (defaultConfig === 'SPA') {
    model = 'spa'
  } else if (defaultConfig === 'MultiTab') {
    model = 'tabs'
  } else if (defaultConfig === 'BrowserTab') {
    model = 'btab'
  }
  return model
}
const _initMenuWidth = (value) => {
  let result
  const menuId = JSON.parse(cache.getItem('menuId'))
  if (value) {
    switch (value) {
      case 'navTree':
        result = configMenuWidth || 195
        break
      case 'megaMenu':
        result = 15
        break
      case 'megaTree':
        result = menuId && menuId.length > 1 ? configMenuWidth || 195 : 15
        break
      default:
        result = configMenuWidth || 195
    }
  }
  return (!pageStyle && result) || 195
} 
const _getBgTheme = (themeBgColorB) => {
  let className = ''
  let theme = ''
  switch (themeBgColorB) {
    case 'item10':
      className = 'ro-bg-theme-white'
      theme = 'light'
      break
    case 'item11':
      className = 'ro-bg-theme-dark'
      theme = 'dark'
      break
    case 'item12':
      className = 'ro-bg-theme-morandi'
      theme = 'morandi'
      break
    default:
      break
  }
  return {
    className,
    theme
  }
}
const linkMsgPage = (title, link, param) => {
    _this.$flexTabs.createTab(title, link, JSON.parse(param));
  }
  const openReadedMsg = (params) => {
    if (!params) {
      _this.$flexTabs.createTab(langData.base.appframe.app.history, 'Person/Messages');
    } else {
      _this.$flexTabs.createTab(langData.base.appframe.app.allUnread, 'Person/MessageMoreInfo');
    }
  }
const _menuPage = () => {
  if(state.nopermit){
      return <img src={NoPermit} style={{width:'100%',height:'100%'}} alt=""/>
    }
  const { className } = _getBgTheme(store.themeBgColorB);

  let paramStr = ''
  let param = {}
  try {
    paramStr = decodeURIComponent(atob(route.fullPath.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    param = {
      __id: 'Home',
      __name: langData.base.appframe.app.home
    }
  }
  if (param.noMenu) {
    // const ComPage = _renderComponent(props, {
    //   __id: Math.uuid(),
    //   url: route.path.slice(1),
    //   param,
    //   configProperties: _this.$config
    // }, undefined, true)
    // return ComPage

    const tabItem = {
      __id: Math.uuid(),
      url: route.path.slice(1),
      param,
      configProperties: _this.$config
    }
    tabItem.comProps = {
      ...attrs,
      param: {
        ...(param || {}),
        __id: tabItem.__id,
        __name: tabItem.name
      }
    }
    return (
        <GlobalConfig config={{ ..._this.$config }}>
          <ComposeCom
              comProps={tabItem.comProps}
              tab={tabItem}
              tabItem={tabItem}
          />
        </GlobalConfig>
    )

  }

  if (store.menuType) {

    return (
      <HotKeys>
        <GlobalConfig config={{ ..._this.$config }}>
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: store.themeColor,
                borderRadius: 2,
                autoInsertSpaceInButton: false
              }
            }}
            locale={I18N.lang==='zhCN'?zhCN:en}
          >
            <Spin spinning={store.loading} tip={langData.base.appframe.app.loading}>
              <div class={`${className}`} style={{ display: "flex", flexDirection: 'column' }}>
                <NavMega
                  key={store.menuType}
                  {...props}
                  {...attrs}
                  selectedKey={param.__id}
                  NavRight={PersonalManager}
                  openDetailMsg={linkMsgPage}
                  openReaded={openReadedMsg}
                />
                <div class='ro-container-other-nav-tree'>
                  <NavTree
                    {...props}
                    {...attrs}
                    menu={store.menuList}
                    selectedKey={param.__id}
                  />
                  <FlexTabs
                    {...props}
                    {...attrs}
                  />
                </div>
              </div>
            </Spin>
          </ConfigProvider>
        </GlobalConfig>
      </HotKeys>
    )
  }
  return ''
}
</script>

<style lang='less'>
@import url("./style/index.less");
@import url("../../style/bgtheme.less");
</style>
