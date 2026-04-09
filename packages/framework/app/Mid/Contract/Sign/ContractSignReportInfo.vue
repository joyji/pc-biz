<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, DataTablePicker, Button, openModal,} from '@amix/components';
import ContactsList from '../../../Cust/CustomerMana/RelationPages/Enterprise/ContactsTabs/ContactsList.vue';

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo

  _this.voinfo.setItemTemplate("signDate",(text)=>{
    return <DateRangePicker value={text} readOnly={props.readOnly}
                            onChange={(e)=>{
      _this.voinfo.setValue('signDate',e)}}/>
  })

  if(!props.readOnly){
    _this.voinfo.setItemSuffix('custSignPersonnelName', () => {
      return <Icon type='Icon-Form-Input-Search-Nomal' onClick={() => openContactsList()} />
    });
  }
}

const openContactsList = () =>{
  openModal(<ContactsList param={{custId:_this.voinfo.getValue('custId')}} contextPath={'cust'}/>,{
    title:'选择联系人',
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      let row = component.getSelectedRow();
      if(row == undefined){
        _this.$Message.warn("请至少选择一条！");
        return;
      }
      _this.voinfo.setValue('custSignPersonnelName',component.getSelectedRow()['name'])
      modal.close()

    }
  })
}

const saveData = (cb) => {
  return _this.voinfo.saveData();
}

const saveWithoutValidate = (cb) => {
  return _this.voinfo.saveWithoutValidate();
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractsign-ContractSignReportInfo"
        dataReady={dataReady}
        reading={props.readOnly}
        contextPath="mid"
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  saveWithoutValidate
}))
</script>
<style lang='less'>

</style>
