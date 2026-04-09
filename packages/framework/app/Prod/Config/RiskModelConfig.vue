<template>
  <component :is='_renderRiskModelConfig'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function,
  readOnly:Boolean
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  // _this.voInfo.setValue('id', _this.roId)
  if(props.readOnly){
    //设置所有表单项的阅读模式
    _this.voInfo.setAllReadingMode(true);
  }
}

const saveRiskModelConfig = (cb) => {
  _this.voInfo && _this.voInfo.setValue('productId',cb.productId);
  return _this.voInfo && _this.voInfo.saveData()
  // _this.voInfo && _this.voInfo.saveData((err, values) => {
  //   if (err) {
  //     _this.$Message.error(langData.base.appframe.system.saveFailed)
  //   } else {
  //     _this.voInfo.refresh()
  //   }
  // })
}

// 暂存
const tempSaveRiskModelConfig = (cb) => {
  _this.voInfo && _this.voInfo.setValue('productId',cb.productId);
  nextTick(()=>{
    return _this.voInfo.saveWithoutValidate()
  })
}

const _renderRiskModelConfig = () => {
  return (
      <DetailInfo
          dataFormId="product-RiskModelConfig"
          dataReady={dataReady}
          saveMessageEnable={false}
          params={{productId: _this.roId}}
          reading={props.readOnly}
          contextPath={'Prod'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveRiskModelConfig,
  tempSaveRiskModelConfig
})
</script>
<style lang='less'>

</style>
