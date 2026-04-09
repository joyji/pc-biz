<!--
 * @Author: xhan4
 * @Date: 2022-05-09 09:36:57
 * @LastEditTime: 2022-05-09 10:57:26
 * @LastEditors: xhan4
 * @Description: CorpInfo
-->
<template>
  <component :is="_renderCorpInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy

const props = defineProps({
  corpId: String,
  refresh: Function
})
_this.templateId = props.corpId
const state = reactive({
  corpId: props.corpId
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const corpInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) { /* empty */ } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderCorpInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-CorpInfo"
            formReady={formReady}
            params={{corpId: state.corpId}}
            disabledContainer={true}
        />
      </div>
  )
}
defineExpose({
  corpInfoSave
})

</script>
<style lang="less">

</style>
