<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,} from '@amix/components';

const props = defineProps({
  contractId: String,
  archiveApplyId: String,
  taskDefKey: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo

  if(props.taskDefKey === 'ContractArchiveFlow_01'){
    _this.voinfo.setValueReadonly('haveReceived', true);
    _this.voinfo.setItemRequired('paperRecords',true)
  }else{
    _this.voinfo.setItemRequired('haveReceived', true);
    _this.voinfo.setValueReadonly('paperRecords', true);
  }
  _this.voinfo.setValueReadonly('archiveDate',false);
  _this.voinfo.setItemRequired('archiveDate',true)

  if (props.readOnly === true) {
    _this.voinfo.setValueReadonly('archiveDate',true);
    _this.voinfo.setValueReadonly('paperRecords', true);
    _this.voinfo.setValueReadonly('haveReceived', true);
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}
const getName = () =>{
  return _this.voinfo.getValue('custName')
}
const saveContractBaseInfo = (cb) => {
  return _this.voinfo.saveWithoutValidate();
}

const commitContractBaseInfo = (cb) => {
  return _this.voinfo.saveData();
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contract-ContractArchiveBaseInfo"
        contextPath="After"
        dataReady={dataReady}
        formReady={formReady}
        params={{
          contractId: props.contractId,
          archiveApplyId: props.archiveApplyId
        }}

    />
  </div>;
}
defineExpose(({
  saveContractBaseInfo,
  commitContractBaseInfo,
  getName
}))
</script>
<style lang='less'>

</style>
