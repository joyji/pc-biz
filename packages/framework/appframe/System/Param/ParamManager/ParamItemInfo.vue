<!--
 * @Author: xhan4
 * @Date: 2022-05-20 10:20:41
 * @LastEditTime: 2022-05-20 10:24:51
 * @LastEditors: xhan4
 * @Description: ParamItemInfo
-->
<template>
  <component :is='_renderParamItemInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String,
  paramItemCode: String,
  refreshList: Function
})
const state = reactive({})
_this.roParamCode = props.paramCode
_this.roParamItemCode = props.paramItemCode

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roParamItemCode) {
    _this.voInfo.setValueReadonly('code', true)
  } else {
    _this.voInfo.setValue('enable', 'Y')
  }
  _this.voInfo.setValue('paramCode', _this.roParamCode)
}

const paramItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      props.refreshList();
    }
    cb(err, values)
  })
}

const _renderParamItemInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-ParamItemInfo"
            dataReady={dataReady}
            params={{paramCode: _this.roParamCode, paramItemCode: _this.roParamItemCode}}
        />
      </div>
  )
}
defineExpose({
  paramItemInfoSave
})
</script>
<style lang='less'>

</style>
