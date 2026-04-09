<!--
 * @Author: xhan4
 * @Date: 2022-05-12 11:15:47
 * @LastEditTime: 2022-05-13 14:26:40
 * @LastEditors: xhan4
 * @Description: DocTypeSummary
-->
<template>
  <component :is="_renderDocTypeSummary"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  doclistId: String,
  doclistCode: String,
  operation: String,
  refresh: Function
})
_this.roDoclistCode = props.doclistCode

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

// 保存操作
const doctTypeSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.app.investcontract.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderDocTypeSummary = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-DocTypeSummary"
            params={{doclistId: props.doclistId, operation: props.operation}}
            formReady={formReady}
        />
      </div>

  )
}

defineExpose({
  doctTypeSave
})
</script>
<style lang="less">

</style>
