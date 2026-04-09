<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DataTablePicker, Message, openModal} from '@amix/components';
import ContactsList from '../../../Cust/CustomerMana/RelationPages/ContactsTabs/ContactsList.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  contractId: String,
  custId : String,
  operation: String
})
const state = reactive({})

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  if (props.operation == 'add') {
    //签约角色
    _this.voinfo.setItemOnChange('signerAs', value => {
      if (value === 'Others') {
        //_this.voinfo.setReadingMode('signerType', true);
        _this.voinfo.setValue('signerType', '');
        _this.voinfo.setItemSuffix("signerName", (text, record, index) => {
          return (
              <DataTablePicker
                  dataFormId="cust-custAll_Picker"
                  pageSize={5}
                  title={'请选择客户'}
                  onOk={(e, row) => {
                    if (row) {
                      _this.voinfo.setData({
                        custId: row.id,
                        signerName: row.custName,
                        signerIdentityType: row.custCertificateType,
                        signerIdentity: row.custCertificateNo,
                      });
                    }
                  }}
              />
          )
        });
      } else {
        //_this.voinfo.setReadingMode('signerType', false);
        _this.voinfo.setItemSuffix("signerName", () => {
          return (
              <div></div>
          );
        });
        loadRemoteSignerData(value, _this.voinfo.getValue('signerType'))
      }
    })
    //主体类型
    //若签约主体为自然人客户，则反显签约主体名称，不可编辑。
    _this.voinfo.setItemOnChange('signerType', value => {
      if (value === 'CUST_INFO_PERSON') {
        _this.voinfo.setItemSuffix("receiverName", () => {
          return (
              <div></div>
          );
        });
      } else {
        _this.voinfo.setItemSuffix("receiverName", () => {
          return <Icon type='Icon-Form-SelectPopup-Hover' onClick={() => openContactsList()} />
        });
      }
      loadRemoteSignerData(_this.voinfo.getValue('signerAs'), value)
    })
  }
};

const loadRemoteSignerData = (signerAs, signerType)=>{
  console.error(signerAs,signerType)
  if(!signerAs || !signerType){
    return
  }
  // _this.$rest.get('/contract/signatory/info/signerAs',{ signerAs, signerType, contractApplyId: props.contractApplyId, contextPath: props.contextPath } )
  //     .then(res =>{
  //       if( res.data ){
  //         _this.voinfo.setData(res.data)
  //       }
  //     })
}

const dataReady = (voInfo) => {
  _this.voinfo = voinfo;
};

const openContactsList = () =>{
  const custId = _this.voinfo.getValue('custId');
  openModal(<ContactsList param={custId} contextPath={'Cust'}/>,{
    title:'选择签约人',
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      modal.close()
      _this.voinfo.setValue('receiverName',component.getSelectedRow()['name'])
      _this.voinfo.setValue('receiverIdentity',component.getSelectedRow()['idNo'])
      _this.voinfo.setValue('receiverContact',component.getSelectedRow()['mobilePhone'])
    }
  })
}

const save = (cb) => {
  _this.voinfo.saveData((error, res) => {
    cb && cb(error, res)
  },{
    contractId : props.contractId,
    custId : props.custId,
  });
}

const render = () => {
  return (<DetailInfo
      dataFormId="supplier-SignerConfigInfo"
      formReady={formReady}
      dataReady={dataReady}
      contextPath={'cust'}
  />)
}

defineExpose(({
  save
}))
</script>

<style lang="less">

</style>
  