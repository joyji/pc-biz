<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2022-03-29 10:54:09
 * @LastEditors: xhan4
 * @Description:加载动画
-->
<template>
  <component :is="_renderLoading"/>
</template>
<script lang="jsx" setup>
import {Button, Loading} from "@amix/components"
import {FullScreen} from '@amix/tools'

const screenObj = new FullScreen()
const state = reactive({
  isFull: 'non-full'
})

onMounted(() => {
  document.addEventListener('fullscreenchange', fullScreenHandle, false)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', fullScreenHandle, false)
})

const fullScreenHandle = () => {
  if (document.fullscreenElement) {
    console.log('进入全屏')
    if (state.isFull !== 'full') {
      state.isFull = 'full'
    }
  } else {
    console.log('退出全屏')
    state.isFUll = 'non-full'
  }
}
const handleClick = () => {
  screenObj.Fullscreen('.xrk-screen')
  state.isFull = 'full'
}
const _renderLoading = () => {
  return (
      <div style={{marginLeft: '500px', marginTop: '200px', height: '100%', border: '1px solid'}}>
        <Button onClick={handleClick}>FullScreen::::{state.isFull}</Button>
        <div class='xrk-screen'>
          <Loading/>
          <div style={{color: 'red'}}>图标状态： {state.isFull}</div>
        </div>
      </div>
  )
}
</script>
<style lang="">

</style>
