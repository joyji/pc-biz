<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DataTablePicker, Message, openModal} from '@amix/components';
import ContactsList from '../../Cust/CustomerMana/RelationPages/ContactsTabs/ContactsList.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  contractDocSignatoryId: String,
  readOnly:Boolean
})
const state = reactive({})

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  if(props.readOnly){
    _this.voInfo.setValueReadonly('signerAs', true);
    _this.voInfo.setValueReadonly('signerType', true);
    _this.voInfo.setValueReadonly('signPointType', true);
  }
  _this.voInfo.setItemSuffix('receiverName', () => {
     return <Icon type='Icon-Form-Input-Search-Nomal' onClick={() => openContactsList()} />
  });
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const openContactsList = () =>{
  openModal(<ContactsList param={{custId:_this.voInfo.getValue('custId')}} contextPath={'Cust'}/>,{
    title:'选择签约人',
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      modal.close()
      _this.voInfo.setValue('receiverName',component.getSelectedRow()['name'])
      _this.voInfo.setValue('receiverIdentity',component.getSelectedRow()['idNo'])
      _this.voInfo.setValue('receiverContact',component.getSelectedRow()['mobilePhone'])
    }
  })
}

const save = (cb) => {
  _this.voInfo.saveData((error, res) => {
    cb && cb(error, res)
  });
}

const render = () => {
  return (<DetailInfo
      dataFormId="esign-ESignSignatoryConfigDetail"
      formReady={formReady}
      contextPath="mid"
      dataReady={dataReady}
      params = {{contractDocSignatoryId: props.contractDocSignatoryId}}
  />)
}

defineExpose(({
  save
}))
</script>

<style lang="less">

</style>
  