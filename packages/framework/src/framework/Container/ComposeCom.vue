<!--
 * @Author: xhan4
 * @Date: 2022-02-21 10:08:36
 * @LastEditTime: 2022-08-31 16:27:41
 * @LastEditors: rhuang
 * @Description: ComposeCom
-->

<template>
  <component :is='renderComposeCom' ref='composeComRef'/>
</template>
<script lang='jsx' setup>
import {Spin} from "@amix/components"
import ErrorPage from './ErrorPage'
import {useRoute} from 'vue-router'
import {useAppStore} from '@/stores/app'
import {cache, eventBus, listener, objectFuncs} from "@amix/tools";
import { getCurrentInstance } from "vue"
import DynamicCom from './DynamicCom.vue'

const {surface} = inject('GLOBAL_CONFIG', {})
const {filterProps} = objectFuncs
const store = useAppStore()
const _this = getCurrentInstance().proxy
const composeComThis = {}
const route = useRoute()
const pageStyle = surface.defaultOptions.pageStyle
const paramStr = route.fullPath !== '/' ? decodeURIComponent(atob(route.fullPath.split('?')[1])) : '{}'
const props = defineProps({
  refreshStatus: Boolean,
  activeTabId: String,
  dashButton: Object,
  tab: Object,
  comProps: Object,
  tabItem: Object,
  refreshId: String,
  refreshParam:{
    type: Object,
    default: {}
  },
})
const state = reactive({
  spinning: false,
  refresh: false,
  error: false,
  dom: null,
  tip: null,
  zIndex:10,
  spinningStyle:{}
})

const obtainParam = (param, paramStr) => {
  const timbP = JSON.parse(cache.getItem('timb')) || []
  if (!paramStr) {
    return param
  }
  let paramData = {}
  timbP?.forEach(fit => {
    if (fit[paramStr.__id]) {
      paramData = fit[paramStr.__id]
    }
  })
  if (Object.keys(paramData).length !== 0) {
    return {...paramData, ...paramStr, ...param}
  }
  if (Object.keys(paramData).length === 0) {
    return {...paramStr, ...param}
  }
}

composeComThis.flag = true
composeComThis.update = false
composeComThis.param = obtainParam(props.comProps.param, paramStr && JSON.parse(paramStr))
composeComThis.tabLeaveObj = {}

const composeComRef = ref(null)
// onBeforeUpdate(() => {
//   return composeComThis.update;
// })

watch(() => props.refreshStatus, (newRefreshStatus, oldRefreshStatus) => {
  if (oldRefreshStatus !== newRefreshStatus && !state.spinning) {

    if (_checkRefreshId(props.tabItem.__id, props.refreshId)) {
      refresh()
    }
  }
})
watch(() => store.menuWidth, (newMenuWidth, oldMenuWidth) => {
  if (newMenuWidth !== oldMenuWidth) {
    let comWidth = document.documentElement.clientWidth - newMenuWidth
    const curFixed = store.topFixed[store.activeTabId];
    if (curFixed) {
      comWidth += 20
    }
    if (state.dom) {
      // state.dom.style['max-width'] = comWidth + 'px'
    }
    // 触发全局的宽度变化监听方法
    eventBus.emit('WidthChange', {width: comWidth})
  }
})
watch(() => [props.activeTabId, props.tabItem], ([newActiveTabId, newTabItem], [oldActiveTabId, oldTabItem]) => {
  if (newActiveTabId === newTabItem.__id && oldActiveTabId !== newActiveTabId) {
    eventBus.emit('WidthChange')
  }
})

onMounted(() => {
      /* eslint-disable */
      state.dom = composeComRef.value
      // _setComHeight()
      // addOnResize(_checkWidth)
      eventBus.on('changeTopFixed', (flag) => {
        store.changeTopFixed(store.activeTabId, flag)
      })
    }
)

onBeforeUnmount(() => {
  eventBus.off('changeTopFixed')
  if (state.dom) {
    state.dom.onscroll = null
  }
})
onUpdated(() => {
  // _setComHeight()
})

const _checkRefreshId = (id, refreshId) => {
  if (refreshId) {
    if (Array.isArray(refreshId)) {
      return refreshId.includes(id)
    }
    return id === refreshId
  }
  return false
}
const refresh = () => {
  if (state.dom) {
    state.dom.onscroll = null
  }
  composeComThis.param = {...composeComThis.param,...props.refreshParam}
  composeComThis.update = true
  state.refresh = true
  state.error = false
  nextTick(() => {
    state.refresh = false
    composeComThis.update = false
  })
}
const _checkWidth = () => {
  if (composeComThis.flag) {
    composeComThis.flag = false
    setTimeout(() => {
      // _setComHeight()
      composeComThis.flag = true
    }, 100)
  }
}
const _setComHeight = () => {
  // 设置flextabs中tabContent组件内容的显示高度
  const subNum = pageStyle === 'v3' ? '20' : 0
  const height = (document.documentElement.clientHeight - ((props.tab && props.tab.param && props.tab.param.noMenu) ? 0 : 100))
      - subNum - 16
  if (state.dom) {
    state.dom.style.height = height + 'px'
  }
  // 浏览器宽度变化需要触发组件宽度变化的方法
  const comWidth = document.documentElement.clientWidth - store.menuWidth - 5
  if (state.dom) {
    state.dom.style['max-width'] = (comWidth) + 'px'
  }
  // 触发全局的宽度变化监听方法
  eventBus.emit('WidthChange', {width: comWidth, height: height})
}
const closeLoading = () => {
  composeComThis.update = true
  state.spinning = false
  composeComThis.update = false
}
const openLoading = (tip,zIndex=10,style) => {
  composeComThis.update = true
  state.zIndex = zIndex
  state.tip = tip
  state.spinning = true
  composeComThis.update = false
  state.spinningStyle=style
}

const _back = () => {
  _this.$flexTabs.goToTab()
}

// 针对业务常用刷新功能的页面特定做优化，页面需要定义refresh属性，监听props.refresh变化刷新页面
const refreshList = [
    'Common/DashBoard/HomeTask'
]

//声明provide

const renderComposeCom = () => {
  // 将props.param展开并透传， 以简化以下业务组件写法 registerId = props.param ? props.param.registerId : props.registerId
  const paramProps = filterProps(composeComThis.param, ['__id', '__name', '__pathname', '__usrid'])
  return (
      <div class={`compose-container${pageStyle}`} id={composeComThis.param.__id}>
        {
          <Spin spinning={state.spinning} tip={state.tip} style={{zIndex: state.zIndex, ...state.spinningStyle}}>
            {
              refreshList.includes(props.tab.url) ? (
                  state.error ?
                        <ErrorPage
                            refresh={refresh}
                            back={_back}
                        />
                        :
                        <DynamicCom
                            comUrl={props.tab.url}
                            {...paramProps}
                            refresh={state.refresh}
                            param={composeComThis.param}
                        />
              ) : (
                  state.refresh ? null :
                        (state.error &&
                            <ErrorPage
                                refresh={refresh}
                                back={_back}
                            /> ||
                            <DynamicCom
                               comUrl={props.tab.url}
                                {...paramProps}
                                param={composeComThis.param}
                            />
                        )
              )
            }
          </Spin>
        }
      </div>
  )
}
</script>
<style lang='less'>
@import url("./style/index.less");
</style>
