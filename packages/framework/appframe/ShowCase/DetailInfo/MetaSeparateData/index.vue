<template>
  <component :is="_renderMetaSeparateData"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const state = reactive({
  voInfo: null,
  disabled: true
})
const formReady = (formInfo) => {
  _this.formInfo = formInfo
  state.disabled = false
}
const fillData = () => {
  _this.formInfo.setData({
    birth: '1990-02-02 00:00:00.000',
    chnName: 'Alan',
    code: 'P1001',
    gender: 'M',
    name: langData.base.appframe.showCase.allen
  })
}
const getData = () => {
  const result = _this.formInfo.getData()
  _this.$Notify.info(JSON.stringify(result))
  console.log(result)
}

const _renderMetaSeparateData = () => {
  return (
      <div style="text-align:left">
        <Button type={'primary'} class='marginBtn' disabled={state.disabled}
                onClick={fillData}>{langData.base.appframe.showCase.fillInData}</Button>
        <Button type={'primary'} class='marginBtn' onClick={getData}>{langData.base.appframe.showCase.getData}</Button>
        <DetailInfo dataFormId="demo-PersonSimpleInfo" formReady={formReady}/>
      </div>
  )
}
</script>
<style lang="less">
@import url('./index.less');
</style>
