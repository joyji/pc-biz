<!--
 * @Author: xhan4
 * @Date: 2022-04-07 17:37:06
 * @LastEditTime: 2022-05-13 14:27:49
 * @LastEditors: xhan4
 * @Description: AddFolderModal
-->
<template>
  <component :is="_renderAddFolderModal"/>
</template>
<script lang="jsx" setup>
import {Input} from "@amix/components"


let _this  = getCurrentInstance().proxy

const state = reactive({
  value: ''
})
const handleChange = (e) => {
  state.value = e.target.value.trim()
}
const saveFolderData = () => {
  _this.$Message.info(`新建文件夹${state.value}`)
}

const _renderAddFolderModal = () => {
  return (
      <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
      >
        <span>请输入文件夹名称：</span>
        <Input
            value={state.value}
            onChange={handleChange}
            style={{width: '80%'}}
        />
      </div>
  )
}

defineExpose({
  state
})
</script>
<style lang="">
</style>
