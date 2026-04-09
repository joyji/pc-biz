<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { reactive } from 'vue';

const props = defineProps(['contractApplyId', 'contractStage','contractId', 'baselnfoRef']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
  showExtra: false
})

const calculateFormReady = (voList) => {
  insThis.calculatevoList = voList;
  // 承租人保证金比例 lesseeDepositRatio 为0，则承租人保证金是否抵扣 isLesseeDepositDeduction 不必填
  const lesseeDepositRatioV = insThis.calculatevoList.getValue('lesseeDepositRatio');
  insThis.calculatevoList.setItemRequired('isLesseeDepositDeduction', !!lesseeDepositRatioV);
  // 第三方保证金比例 thirdPartyMarginRatio 为0，则第三方保证金是否抵扣 isThirdPartyMarginDeduction 不必填
  const thirdPartyMarginRatioV = insThis.calculatevoList.getValue('thirdPartyMarginRatio');
  insThis.calculatevoList.setItemRequired('isThirdPartyMarginDeduction', !!thirdPartyMarginRatioV);
}

const paymentFormReady = (voList) => {
  insThis.paymentvoList = voList;
}

const profitFormReady = (voList) => {
  insThis.profitvoList = voList;
}

const fundPutExtendDataReady = (voList) => {
  insThis.fundPutExtendvoList = voList;
  const data = insThis.fundPutExtendvoList.getData();
  const invoiceRequirementSequenceDict = insThis.fundPutExtendvoList.getDictItems('invoiceRequirementSequence'); // 发票要求-顺序 
  const invoiceRequirementScaleDict = insThis.fundPutExtendvoList.getDictItems('invoiceRequirementScale'); // 发票要求-范围
  const acceptanceRequirementSequenceDict = insThis.fundPutExtendvoList.getDictItems('acceptanceRequirementSequence'); // 验收要求-顺序

  insThis.fundPutExtendvoList.setItemTemplate('invoiceRequire', (text, record, index) => {
    return (<div style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' ,width:'100%'}}>
      <span style={{ fontSize: '14px', color: '#ff4d4f' }}>*</span>
      第&nbsp;
      <Select
        style={{ width: '100px' }}
        options={state.payCountDict}
        value={data.invoiceRequirementLot}
        showDefault={false}
        readOnly={true}
      />&nbsp;<span>笔 付款</span>
      &nbsp;
      {insThis.fundPutExtendvoList.getValue('invoiceRequirementLot') &&
      insThis.fundPutExtendvoList.getValue('invoiceRequirementLot') < state.payCount ?
        <> &nbsp;
          <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
            前</div> &nbsp;取得
        </>
        :
        <>
          <Select
            style={{ width: '100px' }}
            options={invoiceRequirementSequenceDict}
            value={data.invoiceRequirementSequence}
            showDefault={false}
            readOnly={true} />
          &nbsp;&nbsp;取得</>
      }
      &nbsp;
      {insThis.fundPutExtendvoList.getValue('invoiceRequirementSequence')&&insThis.fundPutExtendvoList.getValue('invoiceRequirementSequence')==='2'?
        <div style={{ width: '100px', height: '27px', background: 'rgb(247,247,247)', border: '1px solid rgb(217,217,217)', padding: '0 4px' }}>
            全部发票</div>
      :
      <Select
        style={{ width: '100px' }}
        options={invoiceRequirementScaleDict}
        value={data.invoiceRequirementScale}
        showDefault={false}
        readOnly={true}
      />}
      </div>)
  })
  insThis.fundPutExtendvoList.setItemTemplate('acceptanceRequirement',(text,record,index)=>{
    return (<div style={{display:'flex',whiteSpace:'nowrap',alignItems:'center',width:'100%'}}>
      <span style={{fontSize:'14px',color:'#ff4d4f'}}>*</span>
      第&nbsp;<Select style={{width:'100px'}} options={state.payCountDict} value={data.acceptanceRequirementLot} showDefault={false} readOnly={true}/>&nbsp;<span>笔 付款</span>
    {insThis.fundPutExtendvoList.getValue('acceptanceRequirementLot')
    &&insThis.fundPutExtendvoList.getValue('acceptanceRequirementLot')<state.payCount?
    <> &nbsp;<div style={{width:'100px',height:'27px',background:'rgb(247,247,247)',border:'1px solid rgb(217,217,217)',padding:'0 4px'}}>前</div> &nbsp;验收</>: 
    <>   &nbsp;<Select style={{width:'100px'}} options={acceptanceRequirementSequenceDict} value={data.acceptanceRequirementSequence} showDefault={false} readOnly={true}/>&nbsp;&nbsp;验货</> }
      </div>)
  })
  const invoiceRequirementScaleV = insThis.fundPutExtendvoList.getValue('invoiceRequirementScale');
  if(invoiceRequirementScaleV === '2'){
    insThis.fundPutExtendvoList.setItemRequired('vatInvoiceCopyAmt',true);
  }else{
    insThis.fundPutExtendvoList.setItemRequired('vatInvoiceCopyAmt',false);
    nextTick(()=>{
      insThis.fundPutExtendvoList.validateItem('vatInvoiceCopyAmt')
    })
  }
}

const isShowExtra = () => {
  const baselnfovoList = props.baselnfoRef.value.insThis.voList; // 项目基本信息
  const bizType = baselnfovoList && baselnfovoList.getValue('bizType');
  state.showExtra = ['1', '2', '3', '6', '7'].includes(resolve2projBiz(bizType));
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

const _render = () => {
  return (
    <div>
      <Fieldset legend="测算信息">
        <DetailInfo
          dataFormId="contractledger-CalculateInfo"
          formReady={calculateFormReady}
          contextPath="after"
          params={{ contractApplyId: props.contractApplyId,contractId: props.contractId, contractStage: props.contractStage }}
        />
      </Fieldset>
      <Fieldset legend="投放信息">
        <DataTable
          dataFormId="contractledger-PaymentInfo"
          formReady={paymentFormReady}
          contextPath="after"
          simpleTable={true}
          params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
        />
        {state.showExtra && <DetailInfo
          dataFormId="contractledger-FundPutExtendInfo"
          dataReady={fundPutExtendDataReady}
          contextPath="after"
          params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
        />}
      </Fieldset>
      <Fieldset legend="租金计划">
        <DataTable
          dataFormId="contractledger-CreditRentPlan"
          formReady={profitFormReady}
          contextPath="after"
          params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
          enableTotal
          // pageSize={0}
          // scroll={{x:1100,y:470}}
        />
      </Fieldset>
      <Fieldset legend="收益指标">
        <DetailInfo
            dataFormId="contractledger-ProfitInfo"
            formReady={profitFormReady}
            contextPath="after"
            params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
        />
      </Fieldset>
    </div>
  )
}

defineExpose({
  isShowExtra
})
</script>

