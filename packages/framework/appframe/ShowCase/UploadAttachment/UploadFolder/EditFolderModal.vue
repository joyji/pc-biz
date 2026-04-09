<!--
 * @Author: xhan4
 * @Date: 2022-04-07 17:40:35
 * @LastEditTime: 2022-04-07 17:59:47
 * @LastEditors: xhan4
 * @Description: EditFolderModal
-->
<template>
  <component :is="_renderEditFolderModal"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const state = reactive({
  value: ''
})
const handleChange = (e) => {
  state.value = e.target.value.trim()
}
const saveFolderData = () => {
  _this.$Message.info(`文件夹名${state.value}`)
}
defineExpose({
  state
})
const _renderEditFolderModal = () => {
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
</script>
<style lang="less">
</style>
