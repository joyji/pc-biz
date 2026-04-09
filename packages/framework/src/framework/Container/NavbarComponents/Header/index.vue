<!--
 * @Author: xhan4
 * @Date: 2022-02-11 11:45:57
 * @LastEditTime: 2022-02-11 11:45:57
 * @LastEditors: xhan4
 * @Description:Header
-->
<template>
  <component :is='renderHeader'/>
</template>

<script lang='jsx' setup>
import {Icon} from "@amix/components"
import config from '@/lib/config'
import {cache, listener} from '@amix/tools'
import {reactive, toRefs} from 'vue'

import {MenuFoldOutlined, MenuUnfoldOutlined} from '@ant-design/icons-vue';
import {getForWeb} from "@amix/components/src/rest";

const {addBodyEventListener, removeBodyEventListener} = listener
const props = defineProps({
  onFold: Function
})
let _this  = getCurrentInstance().proxy
const state = reactive({
  menuFold: 'unfold',
  foldRun: '',
  isFullScreen: false,
  down: true,
  dropRun: '',
  id: Math.uuid(),
  instance: null
})
onMounted(() => {
  addBodyEventListener(state.id, click, 'click')
})
onBeforeUnmount(() => {
  removeBodyEventListener(state.id)
})

const handleMouseOver = (e) => {
  e.stopPropagation()
  state.down = false
  state.dropRun = 'run'
}
const handleMouseOut = (e) => {
  e.stopPropagation()
  state.down = true
  state.dropRun = 'run'
}
const childClick = (e) => {
  e.stopPropagation()
  const ret = e.target.getAttribute('data-key')
  if (ret === 'quit') {
    _this.$rest.postForWeb('/logout', {}, {
      headers: {
        'X-Requested-With': 'XMLHttpRequest'
      }
    },'config').finally(async() => {
      cache.clear() 
      if(process.env.NODE_ENV == 'production'&&process.env.INJECT&&process.env.INJECT.vueAppEnv){
				let env = process.env.INJECT.vueAppEnv
				if(env){
					let globalConfig = await import(`../../../../../global.${env}.json`)
					window.location.replace(globalConfig.logoutUrl)
				}
			}else{
        window.location.reload()
      }
    })
  } else if (ret === 'home') {
    _this.$flexTabs.open('个人主页', 'Person/Information')
  } else if (ret === 'setup') {
    _this.$flexTabs.open('个人设置', 'Person/Setup')
  } else {
    const fit = list.filter(item => item.key === ret)
    fit.length > 0 && _this.$flexTabs.open(fit[0].name, fit[0].component)
  }
}
const click = (e) => {
  const dom = state.instance
  if (!state.down && dom.compareDocumentPosition(e.target) !== 20) {
    state.down = true
  }
}
const handleScreenClick = () => {
  state.isFullScreen = !state.isFullScreen
  state.isFullScreen ? requestFullScreen() : exitFullScreen()
}
const requestFullScreen = () => {
  const element = document.documentElement
  if (element.requestFullscreen) {
    element.requestFullscreen()
  } else if (element.mozRequestFullScreen) {
    element.mozRequestFullScreen()
  } else if (element.webkitRequestFullScreen) {
    element.webkitRequestFullScreen()
  } else if (element.msRequestFullscreen) {
    element.msRequestFullscreen()
  }
}
const exitFullScreen = () => {
  const element = document
  if (element.requestFullscreen) {
    element.requestFullscreen()
  } else if (element.mozCancelFullScreen) {
    element.mozCancelFullScreen()
  } else if (element.webkitCancelFullScreen) {
    element.webkitCancelFullScreen()
  } else if (element.msExitFullscreen) {
    element.msExitFullscreen()
  } else if (element.exitFullscreen) {
    element.exitFullscreen()
  }
}
const handleHomeClick = () => {
  _this.$flexTabs.goToTab && _this.$flexTabs.goToTab()
}
const handleFoldClick = () => {
  state.menuFold = (state.menuFold === 'unfold' ? 'fold' : 'unfold')
  state.foldRun = 'run'
  props.onFold && props.onFold(state.menuFold, 'run')
}

const renderHeader = () => {
  const {menuFold, foldRun, down, dropRun, isFullScreen} = toRefs(state)
  const personalObj = cache.getUser()
  return (
      <div class={'header-container'}>
        <div style={{background: props.themeColor}}
             class={`header-container-left${props.layout} header-container-left${foldRun.value && menuFold.value}`}>
          <Icon onClick={handleHomeClick} type={config.brand.banner.logo}/>
          <span>{config.brand.banner.title}</span>
        </div>
        <div style={{background: props.themeColor}}
             class={`header-container-right header-container-right${props.layout} header-container-right${foldRun.value && menuFold.value}`}>
          <div class={'header-container-right-icon'}>
            {menuFold.value === 'unfold' ? <MenuFoldOutlined onClick={handleFoldClick}/> : <MenuUnfoldOutlined onClick={handleFoldClick}/>}
          </div>
          <div class={'header-container-right-setup'}>

            <Icon onClick={handleScreenClick} type={isFullScreen.value && 'shrink' || 'arrowsalt'}/>
            <div
                ref={instance => state.instance = instance}
                class={'header-container-right-setup-personal'}
                onMouseenter={(e) => handleMouseOver(e)}
                onMouseleave={(e) => handleMouseOut(e)}
            >
              <span class={'header-container-right-setup-personal-header'}/>
              <span class={'header-container-right-setup-personal-text'}>{personalObj.name}</span>
              <span
                  class={`header-container-right-setup-personal-down header-container-right-setup-personal-down${dropRun.value}${down.value}`}><Icon
                  type='down'/></span>
              <span class={`header-container-right-setup-personal-bg${dropRun.value}${down.value}`}/>
              <span
                  onClick={childClick}
                  style={{background: props.themeColor}}
                  class={`header-container-right-setup-personal-box header-container-right-setup-personal-box${dropRun.value}${down.value}`}
              >
                                <span data-key='home'>个人信息</span>
                                <span data-key='setup'>个人设置</span>
                {list.map((item, index) => {
                  return <span key={`cst${index}`} data-key={item.key}>{item.name}</span>
                })}
                <span data-key='quit'>退出</span>
                            </span>
            </div>
          </div>
        </div>
      </div>
  )
}
</script>

<style lang='less'>
@import url('./index.less');
</style>
