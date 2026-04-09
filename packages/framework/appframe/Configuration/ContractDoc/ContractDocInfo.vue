<!--
 * @Author: xhan4
 * @Date: 2022-05-12 14:24:28
 * @LastEditTime: 2022-05-12 14:32:12
 * @LastEditors: xhan4
 * @Description: ContractDocInfo
-->
<template>
  <component :is="_renderContractDocInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object,
  doclistCode: String,
  classification: String,
  operation: String,
  refresh: Function
})
_this.roDoclistCode = null
_this.roClassification = ''

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!_this.roDoclistCode) {
    _this.voInfo.setValueReadonly('doclistCode', false)
    _this.voInfo.setValue('classification', _this.roClassification)
  }
}

const contractDocInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderContractDocInfo = () => {
  _this.roDoclistCode = props.doclistCode
  _this.roClassification = props.classification
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-ContractDocInfo"
            dataReady={dataReady}
            params={{doclistCode: _this.roDoclistCode}}
        />
      </div>

  )
}
</script>
<style lang="less">

</style>
