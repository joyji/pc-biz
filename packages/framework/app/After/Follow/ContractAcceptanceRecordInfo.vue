<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import { nextTick } from 'vue';

const props = defineProps({
  acceptResult: String,
  equipIdList: String,
  acceptEquipIdList: String,
  contractApplyId: String,
  contractId: String
})
const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const notApproved = (cb) => {
  _this.voinfo.validate((error)=>{
    if(error){
      return;
    }
    _this.$rest.post('/follow/updateAcceptResult', {
      'acceptResult':props.acceptResult,
      'equipIdList':props.equipIdList,
      'acceptEquipIdList':props.acceptEquipIdList,
      'contractApplyId':props.contractApplyId,
      'contractId':props.contractId,
      'opinion':_this.voinfo.getValue("opinion")
    },{},'after').then(result => {
      nextTick(()=>{
        cb && cb(result);
      })
    });
  })
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-AcceptanceSubRecordInfo"
        contextPath= {'after'}
        dataReady={dataReady}
    />
  </div>;
}

defineExpose({
  notApproved
})

</script>
<style lang='less'>

</style>
