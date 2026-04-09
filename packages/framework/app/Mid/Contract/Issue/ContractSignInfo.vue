<!--
 * @Author: ddtong
 * @Date: 2024-08-07 09:36:57
 * @LastEditTime: 2024-08-07 10:57:26
 * @LastEditors: ddtong
 * @Description: ContractSignInfo
-->
<template>
  <component :is="_renderContractSignInfo"/>
</template>

<script lang="jsx" setup>
import { DetailInfo, openModal} from "@amix/components";

import EnterpriceContactsList from '../../../Cust/CustomerMana/RelationPages/Enterprise/ContactsTabs/ContactsList.vue';
import IndividualContactsList from '../../../Cust/CustomerMana/RelationPages/Individual/ContactsList.vue';
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  contractDocSignatoryId: String,
  dataType: String,
  signStatus:String
})
const state = reactive({
  receiverContact:'',
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady=(voInfo)=>{
  insThis.voInfo = voInfo;
  if( insThis.voInfo.getValue('signerAs') !== 'Lessor' ){
    insThis.voInfo.setItemRequired('receiverContact', true);
    const signerType = insThis.voInfo.getValue('signerType');
    // 自然人不可修改签约人
    if (signerType === 'CUST_INFO_COMPANY') {
      if (props.signStatus === 'RECALLING' || props.signStatus === 'SIGNING') {
        insThis.voInfo.setValueReadonly('receiverName', true);
      }else {
        insThis.voInfo.setItemSuffix("receiverName", () => {
          return <Icon type='Icon-Form-SelectPopup-Hover' onClick={() => openContactsList()} />
        });
      }
    } else {
      insThis.voInfo.setItemSuffix("receiverName", null);
    }
  }else{
    insThis.voInfo.setReadingMode('receiverContact', true)
    insThis.voInfo.setValueReadonly("receiverContact", true);
    insThis.voInfo.setItemRequired('receiverName', false);
    insThis.voInfo.setItemRequired('receiverIdentity', false);
    insThis.voInfo.setItemRequired('receiverContact', false);
  }
  state.receiverContact = insThis.voInfo.getValue('receiverContact');
}

const openContactsList = () =>{
  const custId = insThis.voInfo.getValue('custId');
  const signerType = insThis.voInfo.getValue('signerType');
  if (signerType === 'CUST_INFO_COMPANY') {
    openEnterpriceReceiverModal(custId)
  } else {
    openIndividualReceiverModal(custId)
  }
}

//法人客户签约人选择
const openEnterpriceReceiverModal = (custId)=>{
  _this.$rest.get(`/cust/getCustData/${custId}/ent`, null, null, 'cust').then((res) => {
    if(res.enterpriseId === null || res.enterpriseId === undefined){
      _this.$Message.warn("未选择签约主体或签约主体在法人客户中不存在或无权限获取")
      return
    }
    if(props.dataType && props.dataType === 'issue'){
      //#IKNM fix 【合同管理-合同出具】出具流程修改签约人，点击下拉框提示没有默认签约人
      //默认签约人是自动填充的时候的，此处要求直接弹自由选择
      // _this.$rest.get(`/custInfo/checkDefaultContacts/${custId}`, null, null, 'cust').then((res1) => {
          // if(res1.data){
          //业务支持和非业务支持ownId有差异、目前非业务支持改组件内部有处理
            openModal(<EnterpriceContactsList param={{ custId: res.enterpriseId, ownId: res.userCode, getCustCategory: getCustCategory }} hideToDetail={true} contextPath={'cust'} />, {
              title: '请选择签约人',
              defaultButton: true,
              onOk: (modal, component, btn) => {
                let row = component.getSelectedRow();
                if (row == undefined) {
                  _this.$Message.warn("请至少选择一条！");
                  return;
                }
                setReceiverInfo(row)
                modal.close()
              }
            })
          // }else{
            // _this.$Message.warn('当前法人客户['+insThis.voInfo.getValue('signerName')+']没有默认签约人')
          // }

      // });


    }else{
      //业务支持和非业务支持ownId有差异、目前非业务支持改组件内部有处理
      openModal(<EnterpriceContactsList param={{ custId: res.enterpriseId, ownId: res.userCode, getCustCategory: getCustCategory }} hideToDetail={true} contextPath={'cust'} />, {
        title: '请选择签约人',
        defaultButton: true,
        onOk: (modal, component, btn) => {
          let row = component.getSelectedRow();
          if (row == undefined) {
            _this.$Message.warn("请至少选择一条！");
            return;
          }
          setReceiverInfo(row)
          modal.close()
        }
      })
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

//自然人客户签约人选择
const openIndividualReceiverModal = (custId)=>{
  _this.$rest.get(`/cust/getCustData/${custId}/ind`, null, null, 'cust').then((res) => {
    if(res.enterpriseId === null || res.enterpriseId === undefined){
      _this.$Message.warn("未选择签约主体或签约主体在自然人客户中不存在或无权限获取")
    }
    openModal(<IndividualContactsList param={{ custId: res.individualId, ownId: res.userCode }} hideToDetail={true} contextPath={'cust'} />, {
      title: '请选择签约人',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        let row = component.getSelectedRow();
        if (row == undefined) {
          _this.$Message.warn("请至少选择一条！");
          return;
        }
        setReceiverInfo(row)
        modal.close()
      }
    })
  })
}

const getCustCategory = ()=>{
  return null;
}

let oldMobilePhone = '';

//获取修改后的手机号
const getMobilePhone = () => {
  return insThis.voInfo.getValue('receiverContact');
}

//设置签约人数据
const setReceiverInfo = (data) =>{
  insThis.voInfo.setValue('receiverName', data['name'])
  insThis.voInfo.setValue('receiverIdentity', data['idNo'])
  insThis.voInfo.setValue('receiverContact', data['mobilePhone'])
  oldMobilePhone = data['mobilePhone'];
}

const save = (cb,extData) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) { /* empty */ } else {
      // _this.$refresh()
    }
    cb(err, values)
  },{
    ...extData,
    'oldReceiverContact':state.receiverContact
  })
}

const _renderContractSignInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="contractissue-UpdateContractSignInfo"
            formReady={formReady}
            contextPath={'mid'}
            params={props}
        />
      </div>
  )
}
defineExpose({
  save,
  getMobilePhone,
  getInfo:()=> insThis.voInfo
})

</script>
<style lang="less">

</style>
