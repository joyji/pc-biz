<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  showDetail: Boolean,
  refreshCancelDocument:Function
})
const state = reactive({
  changeType: ''
})
const _this = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voinfo) => {
  insThis.voinfo = voinfo
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo
  if(props.showDetail){
    insThis.voinfo.setItemVisible('createdByName',true);
    insThis.voinfo.setItemVisible('createdTime',true);
  }
  if(!props.readOnly){
    insThis.voinfo.setItemOnChange('changeType',(value)=>{
      changeTypeChangeEvent(value)
    })
  }

  state.changeType = insThis.voinfo.getValue('changeType');
  props.refreshCancelDocument&&props.refreshCancelDocument(insThis.voinfo.getValue('changeType'))
}

const changeTypeChangeEvent = (value)=> {
  if(state.changeType != null&&value!==state.changeType){
    _this.$Modal.confirm({
      title: '提醒',
      content: '切换变更类型会初始化合同资料，确认操作？',
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        state.changeType = value
        _this.$rest.post('/contractChange/updateChangeType', {contractApplyId:props.contractApplyId,changeType:value},undefined,"mid").then(res => {
          if (res) {
            props.refreshCancelDocument&&props.refreshCancelDocument(value)
          }
        })
      },
      onCancel: () => {

        insThis.voinfo.setValue('changeType',state.changeType)
      }
    });
  } else {
    state.changeType = value
    _this.$rest.post('/contractChange/updateChangeType', {contractApplyId:props.contractApplyId,changeType:value},undefined,"mid").then(res => {
      if (res) {
        props.refreshCancelDocument&&props.refreshCancelDocument(value)
      }
    })
  }
}

const saveContractChangeApplyInfo = (cb) => {
  return insThis.voinfo.saveData();
}
const refresh = () =>{
  insThis.voinfo.refresh()
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractchange-ContractChangeApplyInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
defineExpose(({
  saveContractChangeApplyInfo,
  refresh
}))
</script>
<style lang='less'>

</style>
