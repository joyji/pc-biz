<!--
 * @Author: ddtong
 * @Date: 2024-08-07 09:36:57
 * @LastEditTime: 2024-08-07 10:57:26
 * @LastEditors: ddtong
 * @Description: ContractFileInfoTmp
-->
<template>
  <component :is="_renderContractFileInfoTmp"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  userId: String,
  refresh: Function
})
insThis.templateId = props.userId
const state = reactive({
  userId: props.userId
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const contractFileInfoSave = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) { /* empty */ } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderContractFileInfoTmp = () => {
  return (
      <div>
          <DetailInfo
              dataFormId="contractissue-SignAddOrUpdateInfo"
              formReady={formReady}
              contextPath="mid"
              disabledContainer={true}
          />
      </div>
  )
}
defineExpose({
  contractFileInfoSave
})

</script>
<style lang="less">

</style>
