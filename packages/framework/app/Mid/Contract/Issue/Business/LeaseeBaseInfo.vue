<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, DataTablePicker, Button, openModal,} from '@amix/components';
import ContactsList from '../../../../Cust/CustomerMana/RelationPages/Enterprise/ContactsTabs/ContactsList.vue';
import {onUnmounted} from "vue";
const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  ready:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  props.ready&&props.ready()
  if (!props.readOnly) {
    _this.$rest.get('/contractIssue/queryIsMainContacts', {contactsId:insThis.voinfo.getValue('contactId')},undefined,"mid").then(result => {
        if (result.data) {
          insThis.voinfo.setItemSuffix('contactName', () => {
            return <Icon type='Icon-Form-SelectPopup-Hover' onClick={() => openContactsList()} />
          });
        }
      })
    insThis.voinfo.setItemSuffix('companyName', () => {
      return (
          <><DataTablePicker
              dataFormId="cust-custAll_Picker_Select_Company"
              contextPath="cust"
              pageSize={5}
              reading={props.readOnly}
              title={'请选择客户'}
              onOk={(e, row) => {
                row && insThis.voinfo.setData({
                  companyId: row.id,
                  companyName: row.custName
                });
              }}
          />
            <Button class="btnTableClear" type={''}style={{height: 20, lineHeight: '23px', ...props.btnStyle, cursor: 'pointer',marginLeft:'5px',
              height: '100%',border:'none', borderTop:'none',borderBottom:'none',borderRight:'none',background: 'none'}} size={'small'}
              onClick={()=>{
              insThis.voinfo.setValue('companyId', null)
              insThis.voinfo.setValue('companyName', null)
            }}>清空</Button>
          </>
      );
    })
  }    
}

const openContactsList = () =>{
  openModal(<ContactsList param={{custId:insThis.voinfo.getValue('enterpriseId'), getCustCategory: getCustCategory}} hideToDetail={true} contextPath={'cust'}/>,{
    title:'选择联系人',
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      let row = component.getSelectedRow();
      if(row == undefined){
        _this.$Message.warn("请至少选择一条！");
        return;
      }
      insThis.voinfo.setValue('contactId',component.getSelectedRow()['contactsId'])
      insThis.voinfo.setValue('contactName',component.getSelectedRow()['name'])
      insThis.voinfo.setValue('contactTel',component.getSelectedRow()['telephone'])
      insThis.voinfo.setValue('contactMobile',component.getSelectedRow()['mobilePhone'])
      insThis.voinfo.setValue('contactWechat',component.getSelectedRow()['wechatNo'])
      nextTick(()=>{
        insThis.voinfo.saveData();
      })
      modal.close()

    }
  })
}

const getCustCategory = ()=>{
  return null;
}

const saveLeaseeBaseInfo = (cb) => {
  return insThis.voinfo.saveData();
}

const validateLeaseeBaseInfo = (cb) => {
  return insThis.voinfo.validate();
}

const getData = ()=>{
  return insThis.voinfo.getData()
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-LeaseeBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        params={{
          contractApplyId: props.contractApplyId
        }}
        reading={props.readOnly}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        saveMessageEnable={false}
        columnNumber={props.compareId?1:0}

    />
  </div>;
}
defineExpose(({
  saveLeaseeBaseInfo,
  validateLeaseeBaseInfo,
  getData,
}))
</script>
<style lang='less'>

</style>
