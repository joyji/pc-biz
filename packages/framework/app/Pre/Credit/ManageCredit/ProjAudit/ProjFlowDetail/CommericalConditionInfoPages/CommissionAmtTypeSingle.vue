<template>
  <component :is='_render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const props = defineProps(["params","reading"])
let _this  = getCurrentInstance().proxy
const state = reactive({
    readOnly:props.reading
})

const getData = () => {
  return _this.voInfo.getData();
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.params.relationType === 'proj'){
    let commissionAmtTypeDict = _this.voInfo.getDictItems('commissionAmtType');
    _this.voInfo.setItemDict('commissionAmtType',()=>{
      return commissionAmtTypeDict.filter(item => item.code!=='CommissionAmtType.2');
    })
  }

  if(props.params.relationType === 'sup'){
    if  ("DIRECT_LEASE_IMMOV" === props.params.bizType || "DIRECT_LEASE_MOV_DOM" === props.params.bizType || "DIRECT_LEASE_MOV_EXT" === props.params.bizType){
      let commissionAmtTypeDict = _this.voInfo.getDictItems('commissionAmtType');
      _this.voInfo.setItemDict('commissionAmtType',()=>{
        return commissionAmtTypeDict.filter(item => item.code!=='CommissionAmtType.1');
      })
    } else {
      let commissionAmtTypeDict = _this.voInfo.getDictItems('commissionAmtType');
      _this.voInfo.setItemDict('commissionAmtType',()=>{
        return commissionAmtTypeDict.filter(item => item.code!=='CommissionAmtType.2');
      })
    }
  }
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const _render = () => {
  return (
      <DetailInfo
          dataFormId="credit-CommissionAmtTypeSingle"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  getData
})
</script>
<style lang='less'>
</style>
