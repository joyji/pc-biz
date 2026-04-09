<template>
  <component :is='_renderOffLineWarning'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  productId: String,
  offlineRemarks: String,
  refresh: Function
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
}

const saveOffLineWarning = () => {
  const data=_this.voInfo.getData();
  _this.voInfo.invoke('commitProdOfflineFlow',{
    //flowType:props.flowType,
    productId:_this.productId,
    offlineRemarks:data.offlineRemarks
  }).then((value) => {
    _this.$Message.success('金融产品下线提交成功');
  }).catch(err => {
    _this.$Message.error(err.message)
  });
  // _this.voInfo.saveData((err, values) => {
  //   if (err) {
  //     _this.$Message.error(langData.base.appframe.system.saveFailed)
  //   } else {
  //     _this.$refresh()
  //   }
  //   cb(err, values)
  // })
}

const _renderOffLineWarning = () => {
  return (
      <DetailInfo
          dataFormId="product-OffLineConfirm"
          dataReady={dataReady}
          params={{id: _this.roId}}
          contextPath={'Prod'}
      />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  saveOffLineWarning
})
</script>
<style lang='less'>

</style>
