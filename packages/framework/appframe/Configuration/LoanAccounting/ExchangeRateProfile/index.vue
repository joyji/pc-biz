<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:23:14
 * @LastEditTime: 2023-12-07 18:30:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: ExchangeRateProfile
-->
<template>
  <component :is="_renderExchangeRateProfile"/>
</template>

<script lang="jsx" setup>
const {proxy} = getCurrentInstance()
const _this = proxy
const formReady = (voList) => {
  _this.voList = voList
}

const _renderExchangeRateProfile = () => {
  return (
      <DataTable
          dataFormId="configuration-ExchangeRateList"
          params={{k: 'v'}}
          formReady={formReady}
      />
  )
}
</script>
<style lang="less">

</style>
