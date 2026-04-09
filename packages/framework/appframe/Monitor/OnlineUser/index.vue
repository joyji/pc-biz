<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
const _this = getCurrentInstance().proxy

const formReady = (voList) => {
  _this.voList = voList
}

const render = () => {
  return (
      <DataTable
          dataFormId="monitor-OnlineUserList"
          formReady={formReady}
      />
  )
}
</script>

<style lang="less">
</style>
