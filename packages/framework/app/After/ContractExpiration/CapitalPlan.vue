<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const state = reactive({})

const capitalFormReady = (voList) => {
  _this.capitalVoList = voList

  //需要换行的特殊字符
  const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  const styleObj={ width: '350px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };
  _this.capitalVoList.setColumnWidth(['paymentTerms'],'350px');
  //处理toolTip换行
  _this.capitalVoList.setColumnTemplate('paymentTerms', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    let toolTipStr=text;
    newLineWords.forEach(item=>{
      if(toolTipStr && toolTipStr.indexOf(item)>-1){
        toolTipStr=toolTipStr.replace(item,'\n'+item);
      }
    })
    return (
      <AutoTooltip title={toolTipStr} overlayStyle={{whiteSpace:'pre-wrap'}}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    );
  });

}
const capitalDataReady = (voList) => {
  _this.capitalVoList.setColumnWidth(['capitalDirection', 'verificationStatus', 'isDeduct', 'isBehalf'], '80px');
  _this.capitalVoList.setColumnWidth(['seqNo'], '40px');
};

const rentFormReady = (voList) => {
  _this.rentVoList = voList
}
const rentDataReady = (voList) => {
};

const cashFormReady = (voList) => {
  _this.cashVoList = voList
}
const cashDataReady = (voList) => {
};

const _render = () => {
  return <div>
    <Fieldset legend="资金收付计划">
      <DataTable
        dataFormId="contractledger-FundFundPlan"
        formReady={capitalFormReady}
        dataReady={capitalDataReady}
        contextPath="after"
        params={{ contractId: props.param.contractId, contractApplyId: props.param.record.contractApplyId, contractStage: '1' }}
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
    <Fieldset legend="租金计划">
      <DataTable
        dataFormId="contractledger-FundRentPlan"
        formReady={rentFormReady}
        dataReady={rentDataReady}
        contextPath="after"
        params={{ contractId: props.param.contractId, contractApplyId: props.param.record.contractApplyId, contractStage: '1' }}
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
    <Fieldset legend="现金流">
      <DataTable
        dataFormId="contractledger-CashFlowList"
        formReady={cashFormReady}
        dataReady={cashDataReady}
        contextPath="after"
        params={{ contractId: props.param.contractId, contractApplyId: props.param.record.contractApplyId, contractStage: '1' }}
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
  </div>
}
</script>
