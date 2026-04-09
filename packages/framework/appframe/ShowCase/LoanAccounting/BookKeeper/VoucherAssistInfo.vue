<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:45:54
 * @LastEditTime: 2022-04-11 16:54:42
 * @LastEditors: xhan4
 * @Description: VoucherAssistInfo
-->
<template>
  <component :is="_renderVoucherAssistInfo"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  entryAssistId: String
})

const formReady = (formInfo) => {
  _this.formInfo = formInfo
}

const voucherAssistInfoSave = (cb) => {
  _this.formInfo.saveData((err, values) => {
    if (err) {
      cb && cb(langData.base.appframe.showCase.documentSavedSuccessful)
    } else {
      cb && cb()
    }
  })
}

const _renderVoucherAssistInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="demo-VoucherAssistInfo"
            formReady={formReady}
            params={{entryAssistId: props.entryAssistId}}
            reading
        />
      </div>

  )
}
</script>
<style lang="">

</style>
