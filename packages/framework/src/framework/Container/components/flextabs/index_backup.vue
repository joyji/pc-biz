<!--
 * @Author: rhuang
 * @Date: 2022-04-06 10:03:25
 * @LastEditTime: 2023-12-08 21:55:21
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: FlexTabs
-->
<template>
  <component :is='_renderFlexTabs'></component>
</template>
<script setup lang='jsx'>
import Sortable from 'sortablejs'
import md5 from 'md5'
import { Icon, Notify, Iframe, Button, Modal, Message } from "@amix/components"
import TabPanel from './TabPanel'
import TabContent from './TabContent'
import { depthFirstSearch } from '@/lib/menutransform'
import { BarsOutlined, DoubleRightOutlined, AppstoreOutlined } from '@ant-design/icons-vue'
import { Menu, Dropdown } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'

import { useAppStore } from '@/stores/app'
import { listener, cache, eventBus } from '@amix/tools';
import { watch, watchEffect } from 'vue'
import { nextTick } from 'vue'
const { _prefix, surface, tabLeaveConfirm } = inject('GLOBAL_CONFIG', {})

defineOptions({
  name: 'FlexTabs'
})

let timer;

const { addBodyEventListener, removeBodyEventListener, debounce } = listener
const route = useRoute()
const router = useRouter()
let menusData = []
let _this  = getCurrentInstance().proxy;
let flexTabsThis = {}
const pageType = cache.getItem('pageType')
const pageStyle = surface.defaultOptions.pageStyle
flexTabsThis.dom = null
flexTabsThis.tabsWrapper = null
flexTabsThis.id = Math.uuid()
flexTabsThis.tabStack = []
flexTabsThis.closedTabStack = []
const props = defineProps({
  renderComponent: Function,
  layout: String,
  fold: Boolean,
  colorV3: String,
  resetPageMode: Function
})
const store = useAppStore()
const state = reactive({
  refreshStatus: false,
  tabs: [],
  tabsCollapse: [],
  showTabsCollapse: 'none',
  showOperateCollapse: 'none',
  activeTabId: null,
  isCollapse: false,
  dashButton: {
    collapse: false,
    refresh: true
  },
  navCollapse: true,
  menuWidth: parseInt(surface.defaultOptions.menuWidth, 0) + 15 || 265,
  mouseActiveTabId: '',
  isMouseOver: false,
  tabWeight: 1,
  otherName: [],
  refreshParam: {},
  spinning:false,
  tip:'',
  zIndex:10,
  spinningStyle:{}
})
const sortableRef = ref(null);
// const showMemoryModal = ref(false);
let interval = null;
const __allMenus = ref([])
const _open = (name, url, param, id, forceFreshTab = false) => {
  if (pageType === 'tabs' || pageType === 'spa') {
    return createTab(name, url, param, id, forceFreshTab)
  }
  return openNewTab(name, url, param, id)
}
const _openIframe = (name, url, param, contextPath) => {
  if (pageType === 'tabs' || pageType === 'spa') {
    return createIframeTab(name, url, param, contextPath)
  }
  return createIframeWindow(name, url, param, contextPath)
}
const _close = (id) => {
  if (pageType === 'tabs' || pageType === 'spa') {
    return closeTab(id)
  }
  return closeWindow(id)
}
const _openNewWindow = (name, url, param) => {
  return openNewTab(name, url, param);
};
const _openNewWindowIframe = (name, url, param) => {
  return createIframeWindow(name, url, param);
};
const _getTabs = () => {
  if (pageType === 'tabs' || pageType === 'spa') {
    return getTabs()
  }
  return getWindows()
}
const _goToTab = (id) => {
  if (pageType === 'tabs' || pageType === 'spa') {
    return goToTab(id)
  }
  return goToWindow(id)
}
const _refreshTabs = (id, refreshParam) => {
  if (pageType === 'tabs' || pageType === 'spa') {
    state.refreshParam = refreshParam
    return _refreshTab(id)
  }
  return _refreshWindow(id)
}
const replace = async (item) => {
  let url = item?.url?.replace(/\r\n/g, '')?.trim() || 'NotFound'
  if (url.startsWith('/')) {
    url = url.substr(1)
  }
  const getParam = typeof item.param === 'string' ? JSON.parse(item.param) : item.param
  const _usr = cache.getUser()
  let tempUrl = ''
  let param = {
    ...(getParam || {}),
    __id: item.__id,
    __name: item.__name || item.name,
    __pathname: url,
    __usrid: _usr.id
  }
  param = encodeURIComponent(JSON.stringify(param))
  tempUrl = url + '?' + btoa(param)
  if (tempUrl.length > 2000) {
    url = url + '?' + btoa(encodeURIComponent(JSON.stringify({
      __id: item.__id,
      __name: item.__name || item.name,
      __pathname: url,
      __usrid: _usr.id
    })))
    const timb = JSON.parse(cache.getItem('timb')) || []
    let exist = timb.some(each => Object.keys(each).includes(item['__id']))
    !exist && cache.setItem('timb', JSON.stringify(resetTimb(timb, getParam, item.__id)))
  } else {
    url = tempUrl
  }
  if (window.location.hash !== `#/${url}`) {
    try {
      await router.push(`/${url}`)
    } catch (e) {
    }
  }
}
const _closeAllTabs = () => {
  const allMenus = []
  depthFirstSearch(store.menuData, (menuItem) => {
    allMenus.push(menuItem)
  })
  const indexMenu = allMenus.filter(menuItem => (menuItem.id === 'Home' || menuItem.id === '00'))[0]
  // 置空并且重新生成默认页
  state.tabs = []
  state.showOperateCollapse = 'none'
  state.tabsCollapse = []
  createTab(indexMenu)
  cache.setItem('timb', [])
}

const _closeOtherTabs = () => {
  if (!state.activeTabId) {
    Notify.info({
      description: langData.base.src.components.isNotCurrentlyAvailable,
      duration: 3
    })
  }
  const activeTabId = state.mouseActiveTabId || state.activeTabId
  const finalTabs = state.tabs && state.tabs.filter(tabItems => tabItems.__id === activeTabId)
  state.tabs = finalTabs
  state.activeTabId = finalTabs[0].__id
  state.showOperateCollapse = 'none'
  state.tabsCollapse = []
  _clickTab(finalTabs[0])
  const timbP = (JSON.parse(cache.getItem('timb')) || []).filter(fit => Object.keys(fit).includes(finalTabs[0]['__id']))
  if (timbP.length > 0) {
    cache.setItem('timb', JSON.stringify(timbP))
  } else {
    cache.setItem('timb', [])
  }
}
const closeTab = (id) => {
  _deleteTab(null, { __id: id }, true)
}
const _clickTab = async (currentTabItem, flag = false) => { // flag true 表示不设置权重
                                                            // const isMenuType = __allMenus.value.find(item => item.url && item.url === currentTabItem.url);
                                                            // if (isMenuType) {
                                                            //   _refreshTabs(currentTabItem.__id)
                                                            // }
  let num = state.tabWeight
  if (!flag) {
    if (state.activeTabId !== currentTabItem.__id) {
      ++num
      currentTabItem.tabWeight = num
      await replace(currentTabItem)
      if (currentTabItem.__id === 'Home') {
        state.activeTabId = currentTabItem.__id
        state.isCollapse = false
        state.dashButton = {
          collapse: state.dashButton.collapse,
          refresh: true
        }
        state.tabWeight = num
        _addQueueLast(currentTabItem.__id)

        //点击首页tab的时候,刷新列表
        nextTick(()=>{
          _refreshTabs(currentTabItem.__id)
        })

      }else{
        state.activeTabId = currentTabItem.__id
        state.isCollapse = false
        state.tabWeight = num
        _addQueueLast(currentTabItem.__id)
      }

    }
  } else {
    if (state.activeTabId !== currentTabItem.__id) {
      await replace(currentTabItem)
      if (currentTabItem.__id === 'Home') {
        state.activeTabId = currentTabItem.__id
        state.isCollapse = false
        state.dashButton = {
          collapse: state.dashButton.collapse,
          refresh: true
        }
        _addQueueLast(currentTabItem.__id)

        //点击首页tab的时候,刷新列表
        nextTick(()=>{
          _refreshTabs(currentTabItem.__id)
        })

      }else{
        state.activeTabId = currentTabItem.__id
        state.isCollapse = false
        _addQueueLast(currentTabItem.__id)
      }

    }
  }
}
const _closeLoading = () => {
  state.spinning = false
}
const _openLoading = (tip,zIndex=10,style) => {
  state.zIndex = zIndex
  state.tip = tip
  state.spinning = true
  state.spinningStyle=style
}
const flexTabsExposeFuncs = {
  open: _open,
  openIframe: _openIframe,
  close: _close,
  openNewWindow: _openNewWindow,
  openNewWindowIframe: _openNewWindowIframe,
  getTabs: _getTabs,
  goToTab: _goToTab,
  refresh: _refreshTabs,
  createTab: _open,
  closeAllTabs: _closeAllTabs,
  closeOtherTabs: _closeOtherTabs,
  closeTab,
  clickTab: _clickTab,
  replace,
  openLoading:_openLoading,
  closeLoading:_closeLoading
}
const rootApp = getCurrentInstance().appContext.app
rootApp.config.globalProperties.$flexTabs = flexTabsExposeFuncs
store.globalProperties = rootApp.config.globalProperties
onMounted(() => {
  /* eslint-disable */
  const operateCollapse = document.querySelectorAll(`.${_prefix}-nav-operate-collapse`)
  const tabsCollapse = document.querySelectorAll(`.${_prefix}-nav-tabs-collapse`)
  if (operateCollapse.length > 0) {
    flexTabsThis.operateCollapseTag = operateCollapse[0]
    flexTabsThis.tabsCollapseTag = tabsCollapse[0]
    addBodyEventListener(flexTabsThis.id, _executeCb, 'click')
  }
  // tab的固定长度
  flexTabsThis.tabWidth = 110
  flexTabsThis.tabsLeftWidth = 36
  flexTabsThis.tabsRightWidth = 40
  flexTabsThis.tabIntervalWidth = 0
  flexTabsThis.tabsWrapper = Array.from(flexTabsThis?.dom?.children).filter(d => d.className === `ro-page-content-wrapper`)[0] || {}
  flexTabsThis.offsetWidth = flexTabsThis.tabsWrapper?.offsetWidth
  checkWidth()
  document.oncontextmenu = (e) => {
    if (!state.isMouseOver) return false
    if (window.event) e = window.event
    const mymenu = document.getElementById('ro-nav-operate-collapse');
    state.showOperateCollapse = 'block'
    mymenu.style.left = e.clientX + 5 + 'px'
    mymenu.style.top = e.clientY + 5 + 'px'
    return false
  }
  window.addEventListener('resize', debounce(checkWidth))
  eventBus.on('comDataChange', (evt) => {
    store.comDataChange(evt.comId, evt.status)
  })

  _initTab()
  let allMenus = []
  depthFirstSearch(store.menuData, (menuItem) => {
    allMenus.push(menuItem)
  })
  __allMenus.value = allMenus
  nextTick(() => {
    _sortableGroupDecorator();
  })
  //TODO：关闭Tab页自动释放内存
  //setMemoryListener()
})

onBeforeUnmount(() => {
  removeBodyEventListener(flexTabsThis.id)
  eventBus.off('comDataChange')
  clearTimeout(timer)
  interval && clearInterval(interval)
  // showMemoryModal.value = null
})

const setMemoryListener = () => {
  if(!window?.performance?.memory) return;
  interval = setInterval(() => {
    const { usedJSHeapSize, jsHeapSizeLimit } = window.performance.memory;
    const usedMB = (usedJSHeapSize / (1024 * 1024)).toFixed(2)
    const limitMB = (jsHeapSizeLimit / (1024 * 1024)).toFixed(2)
    if (usedMB > limitMB *0.8) {
      
      _this.$Message.info('文件资源加载过多，如有未保存内容，建议保存后刷新页面。',5);

      // if (!showMemoryModal.value) {
      //   showMemoryModal.value = true

        // Modal.confirm({
        //   title: '温馨提示',
        //   content: '文件资源加载错误，是否重新刷新？如有未保存内容请点击取消按钮',
        //   onOk: () => {
        //     clearInterval(interval)
        //     window.location.reload()
        //   },
        //   onCancel: () => {
        //     showMemoryModal.value = false
        //   },
        //   okText: langData.base.src.components.ok,
        //   cancelText: langData.base.src.components.cancel
        // })
      // }
    }
  }, 30000)
}

const _executeCb = (e) => {
  if ((flexTabsThis.operateCollapseTag && flexTabsThis.operateCollapseTag.compareDocumentPosition(e.target) !== 20)
      || (flexTabsThis.tabsCollapseTag && flexTabsThis.tabsCollapseTag.compareDocumentPosition(e.target) !== 20)) {
    state.showOperateCollapse = 'none'
    state.showTabsCollapse = 'none'
  }
}

watch(() => store.menuData, (newData, oldData) => {
  if (oldData && newData && oldData.length !== newData.length) {
    _initTab()
  }
})
watchEffect(() => {
  store.tabs = state.tabs;
  store.activeTabId = state.activeTabId;
  store.tabWeight = state.tabWeight;
  store.closedTabStack = flexTabsThis.closedTabStack;
  cache.setCache("activeTabId", store.activeTabId);
})
watch(()=>state.tabs,(newTabs,oldTabs)=>{
  try{
    let tips =   Array.from(document.getElementsByClassName('ro-tips-modal'))
    let fixedAnchor = Array.from(document.getElementsByClassName('ro-fixedanchor-item'))
    if(tips.length>0){
      tips.map(i=>i.style.display = 'none')
    }
    if(fixedAnchor.length>0){
      fixedAnchor.map(i=>i.className='ro-fixedanchor-item')
    }
  }catch(e){

  }


},{deep:true})

const _initTab = () => {
  menusData = store.menuData
  const pathname = route.path
  let paramStr = ''
  let param = ''
  let flag = false
  try {
    paramStr = route.fullPath !== '/' ? decodeURIComponent(atob(route.fullPath.split('?')[1])) : '{}'
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    flag = true
    Notify.error({ message: langData.base.src.components.addressIsNotValid })
    param = {
      __id: 'Home',
      __name: langData.base.src.components.homePage
    }
  }
  if (pathname && param && param.__id) {
    let allMenus = []
    depthFirstSearch(menusData, (menuItem) => {
      allMenus.push(menuItem)
    })
    let initTab = allMenus.filter(menuItem => menuItem.id === param.__id)[0]
    if (initTab) {
      initTab = {
        ...initTab,
        param
      }
    } else {
      initTab = {
        ...param,
        url: pathname.replace(/^\//g, ''),
        param
      }
    }
    if (param.container && param.container === 'iframe') {
      createIframeTab(param.__name, param.url, param)
    } else {
      createTab(initTab)
    }
  } else {
    let allMenus = []
    depthFirstSearch(menusData, (menuItem) => {
      allMenus.push(menuItem)
    })
    const indexMenu = allMenus.filter(menuItem => (menuItem.id === 'Home'))[0]
    createTab(indexMenu)
  }
}

const _initCom = (tab, props, c) => {
  const param = {
    ...(props.param || {}),
    __id: tab.__id,
    __name: tab.name
  }
  return props.renderComponent({ ...props, param }, tab, c)
}

const checkWidth = () => {
  if (flexTabsThis.tabsWrapper) {
    const tabsLength = state.tabs.length * (flexTabsThis.tabWidth + flexTabsThis.tabIntervalWidth)
    const spaceWidth = (flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth - (state.tabs.length)
        * flexTabsThis.tabIntervalWidth - tabsLength)
    if (flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth < tabsLength) {
      const isSpace = (flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth - (state.tabs.length) * flexTabsThis.tabIntervalWidth - tabsLength) > flexTabsThis.tabWidth
      const tabWidthNumber = (spaceWidth < flexTabsThis.tabWidth) && spaceWidth / flexTabsThis.tabWidth
      if (isSpace) {
        console.log('isSpace-1:' + isSpace)
      } else {
        // console.log('isSpace-1:' + isSpace);
        /*
        * langData.base.src.components.beganToShrinkSpaceIsInsufficient，进行折叠tabs，将最后一个tab页进行折叠
        * langData.base.src.components.ifTheLastOneIsDisplayedtab,则将正在显示的这个tab的前一个tab进行折叠
        * */
        const lastTabsItem = state.tabs.length ? state.tabs[state.tabs.length - 1] : null
        if (lastTabsItem && lastTabsItem.__id === state.activeTabId) {
          // 如果最后一项是显示的tab页,折叠倒数第二个
          const tempCollapseItems = state.tabs.length ? state.tabs[state.tabs.length - 2] : null
          state.tabs = state.tabs.filter((tabItem) => tabItem.__id !== (tempCollapseItems && tempCollapseItems.__id))
          state.tabsCollapse = tempCollapseItems ? state.tabsCollapse.concat(tempCollapseItems) : state.tabsCollapse
          // 此处暂时先注视，原因：在快速改变浏览器宽度时，此处会陷入死循环
          // tabWidthNumber && checkWidth(); // 当框口变化较大时,重复调用校验

        } else {
          // 如果最后一项不是显示的tab页,进行折叠不改变activeTabId
          const tempCollapseItems = state.tabs.length ? state.tabs.pop() : null
          state.tabsCollapse = tempCollapseItems ? state.tabsCollapse.concat(tempCollapseItems) : state.tabsCollapse
          nextTick(() => {
            tabWidthNumber && checkWidth() // 当框口变化较大时,重复调用校验/
          })
        }
      }
    } else if (flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth > tabsLength) {
      const isSpace = (flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth -
          (state.tabs.length ? state.tabs.length - 1 : 0) * flexTabsThis.tabIntervalWidth - tabsLength) > flexTabsThis.tabWidth
      const tabWidthNumber = spaceWidth > flexTabsThis.tabWidth && spaceWidth / flexTabsThis.tabWidth
      if (isSpace && state.tabsCollapse.length) {
        // console.log('isSpace-2:' + isSpace);
        const tempTabsItems = state.tabsCollapse.length ? state.tabsCollapse.pop() : null
        // activeTabId: tempTabsItems ? tempTabsItems.id : '', //更新显示的tab为刚展开的tab
        state.tabs = tempTabsItems ? state.tabs.concat(tempTabsItems) : state.tabs,
            state.showTabsCollapse = state.tabsCollapse.length ? state.showTabsCollapse : 'none'
        nextTick(() => {
          tabWidthNumber && checkWidth() // 当框口变化较大时,重复调用校验
        })
      }
    }
    flexTabsThis.offsetWidth = flexTabsThis.tabsWrapper.offsetWidth
  }
}
const resetTimb = (originParam, getParam, curId) => {
  let flag = false, result = originParam
  originParam.forEach(item => {
    if (Object.keys(item).includes(curId)) {
      flag = true
    }
    flag = false
  })
  if (!flag) {
    result.push({ [curId]: getParam })
    return result
  }
  return result
}

const _checkTabItem = (name, url, param, id) => {
  let tab = {}
  if (typeof name === 'object') {
    // const __id =  name.id || md5(name.url + JSON.stringify(name.param));
    const __id = name.id || md5(name.url + JSON.stringify(name.__name + param?.record?.taskId || name))
    tab = {
      __id,
      name: name.__name || name.name,
      ...name
    }
  } else {
    // const __id = md5(url + JSON.stringify(param));
    const __id = id || md5(url + JSON.stringify(param?.taskId ? name + (param?.record?.taskId) : param))
    tab = {
      __id,
      name,
      url,
      param
    }
  }
  return tab
}
const _refresh = (id) => {
  state.refreshId = id
}
const _refreshWindow = (id) => {
  window.location.reload()
}
const createIframeTab = async (name, url, param, contextPath) => {
  let num = state.tabs.length > 0 ? state.tabWeight + 1 : state.tabWeight
  const item = _checkTabItem(name, url, param)
  const tempItem = {
    ...item,
    container: 'iframe',
    url: 'Iframe/',
    param: {
      ...param,
      url,
      container: 'iframe',
      contextPath: contextPath,
    }
  }
  await replace(tempItem)
  // iframe组件初始化是路由地址还没变化导致组件报错，添加setTimeout暂时解决
  setTimeout(() => {
    const Com = _initCom(item, { ...props, param }, Iframe)
    _updateTab(tempItem, Com, num)
    return {
      ...item,
      refresh: _refresh
    }
  }, 100)
  //const Com = React.cloneElement(<Iframe />, { url });
  //const TempCom = tprops.compose(Iframe, this, props, item, store.menuType);

}
const createIframeWindow = (name, url, param) => {
  const item = _checkTabItem(name, url, param)
  //const paramStr =  btoa(encodeURIComponent(JSON.stringify(itemParam)));
  return window.open(`${item.url}`)
}
const createTab = async (name, url, param, id, forceFreshTab = false) => {
  debugger
  if(state.tabs.length > 11) {
    _this.$Message.warn('标签页限制最多打开12个，请关闭其它的标签页后重试')
    return
  }
  let num = state.tabs.length > 0 ? state.tabWeight + 1 : state.tabWeight
  const item = _checkTabItem(name, url?.replace(/\\/g, '/'), param, id)
  await replace(item)

  const Com = _initCom(item, { ...props, param })
  _updateTab(item, Com, num)
  if (forceFreshTab) _refreshTab(id ? id : state.activeTabId)
  state.refreshParam = {};
  return {
    ...item,
    refresh: _refresh,
    tabWeight: num
  }
}
const openNewTab = (name, url, param, id) => {
  const item = _checkTabItem(name, url, param, id)
  const itemParam = {
    ...item,
    ...item.param,
    flag: false,
    noMenu: true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(itemParam)))
  return window.open(_this.$rest.getLocationURL(`/#/${item.url}/?${paramStr}`))
}
const closeWindow = () => {
  window.close()
}
const getTabs = () => {
  return state.tabs
}
const getWindows = () => {
  return []
}
const goToTab = (id = 'Home') => {
  const tab = state.tabs && state.tabs.filter(activeTab => activeTab.__id === id)[0]
  if (tab) {
    _clickTab(tab)
  } else {
    createTab(__allMenus.value.filter(menuItem => menuItem.id === id)[0])
  }
}
const goToWindow = (id) => {
  // 直接打开新的Tab
  let allMenus = []
  depthFirstSearch(menusData, (menuItem) => {
    allMenus.push(menuItem)
  })
  const menu = allMenus.filter(menuItem => menuItem.id === id)[0]
  menu && openNewTab(menu.name, menu.url, menu.param)
  //window.open()
}
const _addQueueLast = (itemId) => {
  if (flexTabsThis.tabStack && flexTabsThis.tabStack.includes(itemId)) {
    flexTabsThis.tabStack = flexTabsThis.tabStack.filter(item => item !== itemId)
    flexTabsThis.tabStack.push(itemId)
  } else {
    flexTabsThis.tabStack.push(itemId)
  }
}

const _deleteQueueItem = (itemId) => {
  if (flexTabsThis.tabStack && flexTabsThis.tabStack.includes(itemId)) {
    flexTabsThis.tabStack = flexTabsThis.tabStack.filter(item => item !== itemId)
  } else {
    console.log(langData.base.src.components.thereIsNo)
  }
}
const _updateTab = (item, Com, tabWeight = 1) => {
  const isExsitTabsItem = state.tabs && state.tabs
      .find(tabsItem => tabsItem.__id === item.__id)
  const isExsitCollapseItem = state.tabsCollapse && state.tabsCollapse
      .find(collapseItem => collapseItem.__id === item.__id)
  if (isExsitTabsItem && !isExsitCollapseItem) {
    state.activeTabId = item.__id
    state.tabWeight = tabWeight
  } else if (isExsitCollapseItem && !isExsitTabsItem) {
    _selectTabCollapse({ ...item, Com: Com })
  } else {
    // 新增的时候，当空间不够的时候，应该将第一个tab折叠起来，将新增的tab排列到末尾
    if (_isExistSpaceIfAdd()) {

      state.tabs = state.tabs.concat({ ...item, Com: Com, tabWeight: tabWeight })
      state.activeTabId = item.__id
      state.dashButton = {
        collapse: false,
        refresh: true
      }
      state.tabWeight = tabWeight
    } else {
      const tempCollapseItems = state.tabs.length ? state.tabs.shift() : null
      state.tabs = state.tabs.concat({ ...item, Com: Com, tabWeight: tabWeight })
      state.activeTabId = item.__id,
          state.tabsCollapse = tempCollapseItems ? state.tabsCollapse.concat(tempCollapseItems) : state.tabsCollapse
      state.tabWeight = tabWeight
    }
  }
  // 将点击的tab添加到顺序队列中，方便删除时保持顺序
  _addQueueLast(item.__id)
}
const _isExistSpaceIfAdd = () => {
  if (flexTabsThis.tabsWrapper) {
    const tabsLength = (state.tabs.length + 1) * (flexTabsThis.tabWidth + flexTabsThis.tabIntervalWidth)
    return flexTabsThis.tabsWrapper.offsetWidth - flexTabsThis.tabsLeftWidth - flexTabsThis.tabsRightWidth > tabsLength
  }
}

const _deleteTab = (e, isDeteleTab, isAuto) => {
  _tabLeave((result) => {
    if (result) {
      e && e.preventDefault()    // 阻止默认事件
      e && e.stopPropagation()   // 阻止事件冒泡
      const finalTabs = state.tabs && state.tabs.filter(tabItems => tabItems.__id !== isDeteleTab.__id)
      _deleteQueueItem(isDeteleTab.__id)  // 删除tab队列中的id项目
      if (!flexTabsThis.closedTabStack.includes(isDeteleTab.__id)) {
        flexTabsThis.closedTabStack.push(isDeteleTab.__id) // 已经关闭的tab.__id组成的数组
      }
      if (!state.tabsCollapse.length) {
        // tabsCollapse为零，没有折叠起来的tab
        if (state.activeTabId === isDeteleTab.__id) {
          // 删除的是当前显示的tab,并且没有折叠起来的tab
          // 获取当前删除tab页的索引
          const deleteIndex = state.tabs && state.tabs.findIndex(tabItem => tabItem.__id ===
              isDeteleTab.__id)
          const nextShowIndex = deleteIndex - 1 >= 0 ? deleteIndex - 1 : 0
          const lastTabsNumber = state.tabs.length
          state.tabs = finalTabs
          // const nextTab = state.tabs.find(tabItem => tabItem.__id === flexTabsThis.tabStack[flexTabsThis.tabStack.length - 1]);
          const nextTab = state.tabs.find(tabItem => tabItem.tabWeight === state.tabWeight - 1)
          state.tabWeight = state.tabWeight - 1
          lastTabsNumber > 1 ? _clickTab(nextTab || finalTabs[nextShowIndex], true) : _closeAllTabs()
        } else {
          // 删除的不是当前显示的tab,并且没有折叠起来的tab
          state.tabs = finalTabs
        }
      } else {
        // 有折叠起来的，删除并且进行展开
        //  将折叠项展开到tabs中
        if (state.activeTabId === isDeteleTab.__id) {
          // 删除的是当前显示的tab,并且有折叠起来的tab
          // 获取当前删除页的索引
          const deleteIndex = state.tabs && state.tabs.findIndex(tabItem => tabItem.__id ===
              isDeteleTab.__id)
          // const nextTabInTabs = state.tabs.find(tabItem => tabItem.__id === flexTabsThis.tabStack[flexTabsThis.tabStack.length - 1]);
          const nextTabInTabs = state.tabs.find(tabItem => tabItem.tabWeight === state.tabWeight - 1)
          // const nextTabInCollapse = state.tabsCollapse.find(tabItem => tabItem.__id === flexTabsThis.tabStack[flexTabsThis.tabStack.length - 1]);
          const nextTabInCollapse = state.tabsCollapse.find(tabItem => tabItem.tabWeight === state.tabWeight - 1)
          // 设置下一个显示页的索引
          const nextShowIndex = deleteIndex - 1 >= 0 ? deleteIndex - 1 : 0
          if (nextTabInTabs && !nextTabInCollapse) {
            const tempTabsItems = state.tabsCollapse.length ? state.tabsCollapse.pop() : null
            state.tabs = tempTabsItems ? finalTabs.concat(tempTabsItems) : finalTabs
            state.showTabsCollapse = state.tabsCollapse.length ? state.showTabsCollapse : 'none'
            state.tabWeight = state.tabWeight - 1
            _clickTab(nextTabInTabs || finalTabs[nextShowIndex], true)
          } else {
            state.tabs = nextTabInCollapse ? finalTabs.concat(nextTabInCollapse) : finalTabs
            state.tabsCollapse = state.tabsCollapse.filter(tabCol => tabCol.__id !== nextTabInCollapse.__id)
            state.showTabsCollapse = state.tabsCollapse.length ? state.showTabsCollapse : 'none'
            state.tabWeight = state.tabWeight - 1
            _clickTab(nextTabInCollapse || finalTabs[nextShowIndex], true)
          }
        } else {
          // 删除的不是当前显示的tab,并且有折叠起来的tab
          const tempTabsItems = state.tabsCollapse.length ? state.tabsCollapse.pop() : null
          state.tabs = tempTabsItems ? finalTabs.concat(tempTabsItems) : finalTabs
          state.showTabsCollapse = state.tabsCollapse.length ? state.showTabsCollapse : 'none'
        }
      }
      const updateTimbP = (JSON.parse(cache.getItem('timb')) || []).filter(fit => !Object.keys(fit).includes(isDeteleTab['__id']))
      cache.setItem('timb', JSON.stringify(updateTimbP))
    }
  }, isDeteleTab.__id, isAuto)
  state.isMouseOver = false
}

const _refreshTab = (id = state.activeTabId) => {
  let refreshEl = document.getElementById('refresh-icon');
  refreshEl.classList.add('rotate')
  timer = setTimeout(() => {
    refreshEl.classList.remove('rotate'); // 移除 rotate 类名
    clearTimeout(timer)
  }, 1000); // 1 秒后移除类名，防止动画持续时间过长
  _tabLeave((result) => {
    if (result) {
      state.refreshStatus = !state.refreshStatus
      state.refreshId = id || state.activeTabId
    }
  }, id)
}

// 当tab页刷新的时候或者关闭得时候是否需要再次确认
const _tabLeave = (cb, id, isAuto) => {
  const leaveFuc = store.getTabLeave(id)
  const showTab = state.tabs && state.tabs.filter(activeTab => activeTab.__id === id)
  const param = showTab[0] && showTab[0].param || {}
  let result = tabLeaveConfirm || false
  if (!result && param._tabLeaveConfirm !== undefined) {
    result = param._tabLeaveConfirm
  }
  result = _checkShouldConfirm(result, id)
  if (leaveFuc && typeof leaveFuc === 'function') {
    result = leaveFuc()
  }
  if (isAuto) {
    result = false
  }
  if (result) {
    Modal.confirm({
      title: '温馨提示',
      content: '您有未保存信息，是否确认离开？',
      onOk: () => {
        cb(true)
      },
      onCancel: () => {
        cb(false)
      },
      okText: langData.base.src.components.ok,
      cancelText: langData.base.src.components.cancel
    })
  } else {
    cb(true)
  }
}
const _checkShouldConfirm = (status, tabId) => {
  const comData = store.comData || {}
  return status && Object.keys(comData).some(c => c.split('-').includes(tabId))
}
const _onMouseOver = (currentTabItem) => {
  flexTabsThis.mouseActiveTabId = currentTabItem.__id
  state.mouseActiveTabId = currentTabItem.__id
  state.isMouseOver = true
}

const _onMouseOut = () => {
  state.mouseActiveTabId = ''
  state.isMouseOver = false
}

const _dropHiddenDown = (e) => {
  if (!state.tabsCollapse.length) {
    Message.info(langData.base.src.components.noFold)

    return
  }
  state.showOperateCollapse = state.showOperateCollapse === 'block' ? 'none' : 'none'
  state.showTabsCollapse = state.showTabsCollapse === 'list-item' ? '' : 'list-item'
  e.stopImmediatePropagation()
}

const _selectTabCollapse = async (collapseItem) => {
  const tempTab = state.tabs.shift()
  const tempCollapse = state.tabsCollapse
      .filter(tabsCollapseItem => collapseItem.__id !== tabsCollapseItem.__id)
  await replace(collapseItem)
  state.tabs = state.tabs.concat(collapseItem)
  state.activeTabId = collapseItem.__id
  state.tabsCollapse = [...tempCollapse, tempTab]
  state.isCollapse = true
  state.showTabsCollapse = 'none'
}

const _deleteTabCollapse = (e, collapseItem) => {
  e.preventDefault()    // 阻止默认事件
  e.stopPropagation()   // 阻止事件冒泡
  flexTabsThis.closedTabStack.push(collapseItem.__id)
  state.tabsCollapse = state.tabsCollapse.filter(tabsCollapseItem => collapseItem.__id !== tabsCollapseItem.__id)
  return false
}

const _sortableGroupDecorator = () => {
  new Sortable(sortableRef.value, {
        animation: 150,
        draggable: 'li', // Specifies which items inside the element should be sortable
        // group: "shared",
        dataIdAttr: 'id',
        ghostClass: 'rc-draggable-attribute-ghost', // Class name for the drop placeholder
        chosenClass: 'rc-draggable-attribute-chosen',  // Class name for the chosen item
        dragClass: 'rc-draggable-attribute-drag',  // Class name for the dragging item
        onUpdate: (evt) => {
          const tabs = [...state.tabs];
          const { oldIndex, newIndex } = evt;
          const draggedTab = tabs.splice(oldIndex, 1)[0];
          tabs.splice(newIndex, 0, draggedTab);
          // 处理拖动后的页面
          state.tabs = tabs;
        }
      }
  )
}




const _getTabName = (value, tabPath = []) => {
  if (value.parent) {
    tabPath.push(value.name)
    return _getTabName(value.parent, tabPath)
  }
  return tabPath.push(value.name)
}
const _backAndGoTab = (id) => {
  flexTabsThis.tabStack.pop()
  goToTab(id)
}
const _editBoard = () => {
  state.dashButton = {
    collapse: !state.dashButton.collapse,
    refresh: false
  }
  _refreshTab()
}
const _resetDashButton = (value) => {
  state.dashButton = {
    collapse: value,
    refresh: false
  }
}
const resetPageMode = (value, flag) => {
  props.resetPageMode && props.resetPageMode(value, flag);
}
const handleNavTreeToggle = () => {
  state.navCollapse = !state.navCollapse
  state.menuWidth = !state.navCollapse ? parseInt(config.surface.defaultOptions.menuWidth, 0) + 15 || 265 : 105
  store.navTreeCollapse = state.navCollapse
  document.documentElement.style.setProperty('--nav-tree-width', !store.navTreeCollapse ? "46px" : "180px")
}

const _renderClose = (tabItem) => {
  return (
    <Menu>
      <Menu.Item key='2'>
        <a onClick={(e)=>_deleteTab(e,tabItem)}>关闭</a>
      </Menu.Item>
      <Menu.Item key='0'>
        <a onClick={_closeOtherTabs}>关闭其他</a>
      </Menu.Item>
      <Menu.Item key='1'>
        <a onClick={_closeAllTabs}>关闭所有</a>
      </Menu.Item> 
    </Menu>
  )
}
const _getMenuPath = () => {
  let tabPathArr = [];
  state.activeTabId && store.allMenuList.forEach(item => {
    if (state.activeTabId.includes(item.id)) tabPathArr.push(item.name);
  });
  if (tabPathArr.length === 0) {
    if (state.otherName) {
      state.otherName && store.allMenuList.forEach(item => {
        if (state.otherName.includes(item.id))
          tabPathArr.push(item.name);
      })
      // state.tabs && state.tabs.forEach(item => {
      //   if (item.__id === state.activeTabId) {
      //     tabPathArr.push(item.name);
      //   }
      // })
    }
  }
  return tabPathArr.map((item, index) => {
    if (index === tabPathArr.length - 1) {
      return (<span style={{ color: 'rgba(0,0,0,0.9)' }}>{item}</span>)
    }
    return <><span>{item}</span><Icon type='gy-enter' style={{ padding: '0 5px' }} /></>
  });
}
const getActiveTabPathName = () => {
  let name = ''
  state.tabs && state.tabs.forEach(item => {
    if (item.__id === state.activeTabId) {
      name = item.name;
    }
  })
  return name;
}
const _renderFlexTabs = () => {
  let tabPathName = _getMenuPath();
  const showTab = state.tabs && state.tabs.filter(activeTab => activeTab.__id === state.activeTabId)
  let tabPath = [], dashIcon
  let showTabRefresh = true
  let background = '#ffffff'
  const getParam = showTab.length > 0 ? (typeof showTab[0].param === 'string' ? JSON.parse(showTab[0].param) : showTab[0].param) : {}
  if (showTab && showTab[0]) {
    _getTabName(showTab[0], tabPath)
    dashIcon = showTab[0] && showTab[0].id === 'Home' ? 'dash' : 'undash'
    let userId = cache.getUser().id
    dashIcon = ['test999', 'test015', 'test005', 'system'].contains(userId) ? 'undash' : dashIcon
    background = showTab[0] && showTab[0].id === 'Home' && pageStyle === 'v2' && '#eff3f4'
    if ('showRefresh' in (getParam || {})) {
      showTabRefresh = showTab[0].param.showRefresh
    }
  }
  const back = flexTabsThis.tabStack[flexTabsThis.tabStack.length - 2]
  return (
      <div ref={(instance) => flexTabsThis.dom = instance} class={`flex-tabs flex-tabs${props.fold}`} style={{ background: background }}>
        <div class="ro-page-content-wrapper" id="ro-main-content">
          <div class="ro-page-content" id="ro-main-content-container">
            <div class="ro-main-tabs-container" style={{ overflow: props.layout === 'HA' ? 'auto' : 'visible' }}>
              {
                pageType === 'tabs' ? <div class={`ro-main-tabs-container ro-main-tabs-container-header${pageStyle}`}>
                  {/* {pageStyle === 'v2' ? <Icon class='ro-main-tabs-container-headerv2-icon' type={navCollapse ? 'menu-unfold' : 'menu-fold'} onClick={this.handleNavTreeToggle} /> : ''} */}
                  {/* <div class='tabs-wrapper-line'></div> */}
                  <div class='tabs-wrapper' style={{ background: 'rgb(243,243,243)' }}>
                  <span class={`${_prefix}-icon-reload`}>
                    <Icon
                        type="gy-refresh"
                        id='refresh-icon'
                        style={{ display: tabPath.length > 0 && showTabRefresh ? '' : 'none' }}
                        onClick={(e) => _refreshTab(state.activeTabId, e)}
                    />
                  </span>
                  <ul
                    class={`nav-tabs${pageStyle}`}
                    id="nav-tabs"
                    ref={sortableRef}
                  >
                    {
                      state.tabs && state.tabs.map((tabItem, index) => {
                        let className = '';
                        let clickColor = '';
                        let activeColor = '';
                        if (state.activeTabId === tabItem.__id) {
                          className = `li-active${pageStyle}`;
                          clickColor = store.themeColor;
                          activeColor = 'rgb(243,243,243)';
                        }
                        return (
                          <Tooltip placement="bottom" title={tabItem.name} mouseEnterDelay={0.5} key={tabItem.__id}>
                            <Dropdown overlay={_renderClose(tabItem)} trigger={['contextmenu']}>
                              <div style={{ background: 'rgb(243,243,243)' }}>
                                <li
                                  class={`list-item${pageStyle} ${className} flextabs-tabs`}
                                  style={{ color: clickColor ? clickColor : "", backgroundColor: activeColor ? activeColor : "white", height: '100%' }}
                                  onClick={() => _clickTab(tabItem)}
                                  key={tabItem.__id}
                                  id={`li${tabItem.__id}`}
                                >
                                  <span class='flextabs-tabs-name' style={{ fontSize: '13px' }}>{tabItem.name}</span>
                                  <span
                                    style={{ color: 'rgba(0,0,0,0.26)', display: 'inline' }}
                                    class={`flextabs-tabs-close`}
                                  >
                                    <Icon type="gy-close" onClick={e => _deleteTab(e, tabItem)} />
                                  </span>

                                        <div
                                            ref={inst => flexTabsThis[`splitli${tabItem.__id}`] = inst}
                                            class='flextabs-tabs-split'
                                            style={{ display: (clickColor || index === state.tabs.length - 1) ? 'none' : 'block' }}
                                        ></div>
                                      </li>
                                    </div>
                                  </Dropdown>
                                </Tooltip>
                            );
                          })
                      }
                    </ul>

                    <div class={`dropdown pull-right ro-tabs-collapse ro-tabs-collapse${pageStyle} `} >
                    <span class={`roic-right-operate roic-right-operate${pageStyle}`}>
                      <Icon type="gy-right-arrow" style={{ marginRight: '10px', fontSize: '12px' }} onClick={_dropHiddenDown} />
                    </span>

                      <ul
                          style={{ display: state.tabsCollapse.length ? state.showTabsCollapse : 'none' }}
                          id="ro-nav-tabs-collapse"
                          class="ro-nav-tabs-collapse"
                      >
                        {
                            state.tabsCollapse.length &&
                            state.tabsCollapse && state.tabsCollapse.map((collapseItems) => {
                              return (
                                  <span class="span-no-wrap" key={`span${collapseItems.__id}`}>
                              <li
                                  key={collapseItems.__id}
                                  onClick={() => _selectTabCollapse(collapseItems)}
                              >{collapseItems.name}
                              </li>
                              <Icon type="Icon-Form-Add-Delete-Nomal" class="close-collapse" onClick={e => _deleteTabCollapse(e, collapseItems)} />
                            </span>
                              );
                            })
                        }
                      </ul>
                    </div>
                  </div>
                </div> : null
              }

              <div class="ro-tab-content-container" style={{ display: (state.activeTabId === 'Home' || state.activeTabId === 'HomeTask' || tabPathName.length == 0) ? 'none' : '' }}>
                <div class={`breadcrumb ro-breadcrumb${pageStyle}`} >
                  <div
                      class="ro-tab-pane"
                      id="ro-tab-pane"
                      style={{ backgroundColor: "rgb(244,245,249)" }}
                  >
                    {
                      (tabPath.length) ?
                          <span class='ro-tab-pane-span'>
                        <span style={{ marginLeft: '2px', fontSize: '12px' }}>
                          {tabPathName ? tabPathName : ''}
                        </span>
                      </span>
                          :
                          ''
                    }
                    <div class="ro-tab-right-icon">
                    <span style={{ display: pageType === 'spa' ? '' : 'none', marginTop: 4 }}>
                      <Icon type='Icon-Menu-Refresh2' id="refresh-icon" onClick={() => _refreshTab()} />
                    </span>
                      {/* <span class={`ro-tab-right-icon-${dashIcon}`}>
                                                <Icon type='appstore-o' onClick={this._editBoard} />
                                            </span> */}
                      <span
                          style={{ display: pageType === 'spa' ? '' : 'none' }}
                      >
                      <Button
                          disabled={!back}
                          icon='fa-backward'
                          type='primary'
                          onClick={() => _backAndGoTab(back)}
                          style={{ border: 'none', height: 26, fontSize: 12, position: 'relative', top: 2 }}
                      >
                        {langData.base.src.components.return}
                      </Button>
                    </span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <Spin spinning={state.spinning} tip={state.tip} style={{zIndex:state.zIndex,...state.spinningStyle}}>

                  <TabContent
                      pageType={pageType}
                      colorV3={props.colorV3}
                      layout={props.layout}
                      refreshStatus={state.refreshStatus}
                      refreshId={state.refreshId}
                      refreshParam={state.refreshParam}
                      refresh={_refreshTab}
                      activeTabId={state.activeTabId}
                      tabs={state.tabs}
                      dashButton={state.dashButton}
                      handleDashButton={_resetDashButton}
                      resetPageMode={resetPageMode}
                  />
                </Spin>

              </div>
            </div>
          </div>
        </div>
        <div
            style={{ display: state.showOperateCollapse }}
            id="ro-nav-operate-collapse"
            class="ro-nav-operate-collapse"
            onMouseover={_onMouseOver}
            onMouseout={_onMouseOut}
        >
          <div class="operate-item" onClick={_closeOtherTabs}>{langData.base.src.components.closeTheOther}</div>
          <br />
          <div class="operate-item" onClick={_closeAllTabs}>{langData.base.src.components.closeAll}</div>
        </div>

      </div>
  );
}
defineExpose({
  state,
  checkWidth,
  resetTimb,
  replace,
  createIframeTab,
  createTab,
  closeTab,
  getTabs,
  goToTab,
  handleNavTreeToggle,
  openNewTab
})
</script>
<style lang='less'>
@import url("./style/index.less");
@import url("./mega-tabcontent.less");
</style>
