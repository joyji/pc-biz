<!--
 * @Author: rhuang
 * @Date: 2022-02-11 11:46:19
 * @LastEditTime: 2023-12-07 14:47:55
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: logo
-->
<template>
  <component :is="renderLogo" />
</template>
<script setup lang="jsx">
import config from '@/lib/config'
import { Icon } from "@amix/components"
import Logo from '../../../../public/img/png/logo.png'
import { useAppStore } from '@/stores/app'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const pageStyle = config.surface.defaultOptions.pageStyle
const props = defineProps({
  menuType: String,
  collapse: Boolean
})
const store = useAppStore()
const _handleHome = () => {
  props.backHome && props.backHome()
}
const renderLogo = () => {
  if (pageStyle) {
    return (
      <div
        style={{
          marginLeft: props.menuType ? (!props.collapse ? '2px' : '-12px') : '',
        }}
        class={`${_prefix}-navbar-logov2`}
      >
        <Icon
          style={{ fontSize: !props.collapse ? '30px' : '18px' }}
          onClick={_handleHome}
          type={config.brand.banner.logo}
        />
        <span
          style={{ display: props.collapse ? 'none' : 'inline-block' }}
          class={`${_prefix}-navbar-logov2-text`}
        >
          {!props.menuType ? '' : config.brand.banner.title}
        </span>
      </div>
    )
  } else {
    return (
      <div
        style={{ marginLeft: props.menuType ? '2px' : '' }}
        class={`${_prefix}-navbar-logo`}
      >
      <img src={Logo} class={`${_prefix}-navbar-logo-png`} onClick={_handleHome}/>
        {/* <Icon onClick={_handleHome} type={'gy-logo'} style={{color: store.themeColor}}/> */}
        {/* <span class={`${_prefix}-navbar-logo-text`}>{!menuType.value ? '' : config.brand.banner.title}</span> */}
      </div>
    )
  }
}
</script>
<style lang="less">
@import url("./style/index.less");
</style>
