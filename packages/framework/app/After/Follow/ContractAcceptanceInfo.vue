<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';

const props = defineProps({
  contractApplyId: String,
  contractId: String,
  readOnly: Boolean,
})
const _this = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  _this.$rest.post('/follow/queryEquipInsufficientDescRequired',{
    contractApplyId:props.contractApplyId,
      contractId:props.contractId
  },{},'after').then(res => {
    insThis.voinfo.setItemRequired('equipInsufficientDesc',res.data)
    if(!props.readOnly){
      insThis.voinfo.setValueReadonly('equipInsufficientDesc',!res.data)
    }
  })
}

const saveData = (cb) => {
  return insThis.voinfo.saveData(null, {
    contractId: props.contractId,
  })
}
const validateData = (cb) => {
  return insThis.voinfo.validate(null, {
    contractId: props.contractId,
  })
}
const saveWithoutValidate = (cb) => {
  return insThis.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
  });
}

//刷新详情数据(供外部使用)
const refreshDetailInfo = async () => {
  const equipInsufficientDesc = insThis.voinfo.getValue('equipInsufficientDesc')
  insThis.voinfo.refresh().then(() => {
    //设置部分字段只读:
    _this.$rest.post('/follow/queryEquipInsufficientDescRequired', {
      contractApplyId: props.contractApplyId,
      contractId: props.contractId
    }, {}, 'after').then(res => {
      insThis.voinfo.setItemRequired('equipInsufficientDesc', res.data)
      if(!props.readOnly){
        insThis.voinfo.setValueReadonly('equipInsufficientDesc',!res.data)
      }
      insThis.voinfo.setValue('equipInsufficientDesc', equipInsufficientDesc)
    })
  });
}


const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-AcceptanceInfo"
        contextPath= {'after'}
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId,
          contractId: props.contractId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  validateData,
  saveWithoutValidate,
  refreshDetailInfo
}))
</script>
<style lang='less'>

</style>
