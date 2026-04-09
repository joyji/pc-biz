<!--
 * @Author: xhan4
 * @Date: 2022-05-20 10:25:57
 * @LastEditTime: 2022-05-20 10:28:29
 * @LastEditors: xhan4
 * @Description: ParamInfo
-->
<template>
  <component :is='_renderParamInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String,
  refresh: Function,
  add: Boolean
})
const state = reactive({})
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.paramCode) {
    _this.voInfo.setValueReadonly('code', true)
  }
  if(!props.add){
    _this.voInfo.addButton([{
      name: '保存',
      type: 'primary',
      onClick: summarySave
    }]);
  }

}
const summarySave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      if(props.add) {
        props.refresh && props.refresh()
        cb && cb(err,values)
      }else{
        _this.voInfo.refresh();
      }
    }
  })
}

const _renderParamInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-ParamInfo"
            dataReady={dataReady}
            params={{paramCode: props.paramCode}}
        />
      </div>

  )
}
defineExpose({
  summarySave
})
</script>
<style lang='less'>

</style>
