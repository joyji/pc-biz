<!--
 * @Author: rhuang
 * @Date: 2022-02-11 11:47:36
 * @LastEditTime: 2023-12-08 21:57:11
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <div :class="_prefix+'-error-page-container'" :style="{marginTop: '10%'}">
    <div :class="_prefix+'-error-page-container-img'">{{}}</div>
    <div :class="_prefix+'-error-page-container-content'">
      <div :class="_prefix+'-error-page-container-content-message'">
        <span>{{ langData.base.appframe.errorPage.reason }}</span>
        <ul>
          <li>{{ langData.base.appframe.errorPage.networkError }}</li>
          <li>{{ langData.base.appframe.errorPage.requestError }}</li>
          <li>{{ langData.base.appframe.errorPage.addressError }}</li>
          <li>{{ langData.base.appframe.errorPage.pageError }}</li>
        </ul>
      </div>
      <div :class="_prefix+'-error-page-container-content-opt'">
        <span @click='_refresh'>{{ langData.base.appframe.errorPage.refresh }}</span>
        <span @click='_back'>{{ langData.base.appframe.errorPage.back }}</span>
      </div>
    </div>
  </div>
</template>
<script setup lang='jsx'>

const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  getLocationURL: String,
  refresh: Function,
  back: Function,
})
const _refresh = () => {
  if (props.refresh) {
    _this.$refresh()
  } else {
    window.location.reload()
  }
}
const _back = () => {
  if (props.back) {
    props.back()
  } else {
    window.location.href = props.getLocationURL('/')
  }
}
</script>
<style lang='less'>
@import "./style/index.less";
</style>
