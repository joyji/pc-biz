<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:49:16
 * @LastEditTime: 2022-04-11 15:51:13
 * @LastEditors: xhan4
 * @Description: VoucherEntryInfo
-->
<template>
  <component :is="_renderVoucherEntryInfo"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  voucherEntryId: String
})
const formReady = (formInfo) => {
  _this.formInfo = formInfo
}

const voucherEntryInfoSave = (cb) => {
  _this.formInfo.saveData((err, values) => {
    if (err) {
      cb && cb(langData.base.appframe.showCase.documentSavedSuccessful)
    } else {
      cb && cb()
    }
  })
}

const _renderVoucherEntryInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="demo-VoucherEntryInfo"
            formReady={formReady}
            params={{voucherEntryId: props.voucherEntryId}}
            reading
        />
      </div>
  )
}
</script>
<style lang="">

</style>
