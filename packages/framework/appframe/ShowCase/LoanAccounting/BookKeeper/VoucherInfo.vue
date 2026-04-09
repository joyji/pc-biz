<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:52:08
 * @LastEditTime: 2022-04-11 15:54:20
 * @LastEditors: xhan4
 * @Description: VoucherInfo
-->
<template>
  <component :is="_renderVoucherInfo"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  voucherId: String
})
const formReady = (formInfo) => {
  _this.formInfo = formInfo
}

const voucherInfoSave = (cb) => {
  _this.formInfo.saveData((err, values) => {
    if (err) {
      cb && cb(langData.base.appframe.showCase.documentSavedSuccessful)
    } else {
      cb && cb()
    }
  })
}

const _renderVoucherInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="demo-VoucherInfo"
            formReady={formReady}
            params={{voucherId: props.voucherId}}
            reading={true}
        />
      </div>

  )
}

</script>
<style lang="">

</style>
