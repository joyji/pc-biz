<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const props = defineProps(['contractApplyId', 'contractStage', 'setShowSupplier', 'businessConditionsRef', 'setShowSupplierSpecial', 'contractId', 'leaseListRef']);

const _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
  const clickCustNameFunction = {
    code: "custName",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickCustName('custId', 'custName')}>{text}</a>
      )
    }
  }
  const clickeValuationSubjectFunction = {
    code: "evaluationSubject",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickCustName('evaluationSubjectId', 'evaluationSubject')}>{text}</a>
      )
    }
  }

  const clickeActualControllerNameFunction = {
    code: "actualControllerName",
    cb: (text, record, i) => {
      return (
          <a onClick={() => toIndividualDetail(insThis.voList.getValue("actualControllerId"), true)}>{text}</a>
      )
    }
  }
  insThis.voList.setItemTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
  insThis.voList.setItemTemplate(clickeValuationSubjectFunction.code, clickeValuationSubjectFunction.cb);
  insThis.voList.setItemTemplate(clickeActualControllerNameFunction.code, clickeActualControllerNameFunction.cb);
}

const dataReady = () => {
  const bizType = insThis.voList.getValue('bizType');
  props.setShowSupplier(['1', '2', '3', '6', '7'].includes(resolve2projBiz(bizType)));
  // 投放信息下模版是否显示 
  props.businessConditionsRef?.value && props.businessConditionsRef?.value?.calculatelnfoRef.isShowExtra();

  // 供应商特殊事项 是否显示
  isShowSupplierSpecial();
  
  // 触发租赁物信息的 showDeviceReg函数
  props.leaseListRef?.value && props.leaseListRef?.value.showDeviceReg();
}

// 供应商特殊事项 是否显示
const isShowSupplierSpecial = () => {
  _this.$rest.get('/contractLedger/showSpecialSupplierListCheck', {
    contractId: props.contractId,
    contractStage: props.contractStage
  }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      props.setShowSupplierSpecial(res.data);
    } else {
      _this.$Message.error(res.msg);
    }
  }).catch(e=>{
  });
}

const resolve2projBiz = (bizType) => {
    return {
        'DIRECT_LEASE_MOV_DOM': '1',
        'DIRECT_LEASE_MOV_EXT': '2',
        'DIRECT_LEASE_IMMOV': '3',
        'BACK_LEASE_MOV': '4',
        'BACK_LEASE_IMMOV': '5',
        'FORMAL_BACK_LEASE_INVOICE': '6',
        'FORMAL_BACK_LEASE_NON_INVOICE': '7',
        'BACK_OF_NEW_LEASE_MOV': '8'
    } [bizType]
}

const clickCustName = (code, t) => {
  const codeValue = insThis.voList.getValue(code)
  openCustDetailPage(_this, codeValue);
}

const toIndividualDetail = (record,readOnly)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/Individual/IndividualInfo',{
    id:record,
    readOnly
  })
}

const _render = () => {
  return (
    <Fieldset legend="项目基本信息">
      <DetailInfo
        dataFormId="contractledger-BaseInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}

defineExpose({
  insThis
})
</script>
