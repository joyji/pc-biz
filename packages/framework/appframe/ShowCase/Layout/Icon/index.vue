<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2022-05-11 15:15:27
 * @LastEditors: rhuang
 * @Description:图标库
-->
<template>
  <component :is="_renderIconCase" />
</template>
<script setup lang="jsx">
import { Icon as RoIcon } from "@amix/components"
import { iconData } from '@amix/components/src/icon/iconInfo.js';

const { _prefix, icons } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;

const state = reactive({
  icons: {}
})

onMounted(() => {
  icons?.forEach(icon => {
    _this.$rest.getCommon(icon.path).then(res => {
      state.icons = {
        ...state.icons,
        [icon.name]: res
      }
    })
  })
})

const _renderIconCase = () => {
  return (
    <div id={`${_prefix}-showcase-icon`}>
      <h1 style={{ marginLeft: '20px', marginTop: '10px' }}>{`${langData.base.appframe.showCase.iconLibrary}`}</h1>
      <div class={`${_prefix}-show-case-items`}>
        {
          iconData.glyphs.map((icon) => {
            return (<div key={`${icon.unicode_decimal}${icon.name}${Math.uuid()}`} class={`${_prefix}-show-case-item`}>
              <RoIcon type={icon.font_class} class={`${_prefix}-show-case-item-icon`} />
               <div class={`${_prefix}-show-case-item-text`}>{icon.font_class}</div>
            </div>)
          })
        }
      </div>
    </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
