<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const styleObj = {display:'block', maxWidth:'200px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'};

const formReady = (voList) => {
  insThis.voList = voList;
  // 付款前提
  insThis.voList.setColumnTemplate('paymentTerms', (text, record, i) => {
    return (
        <AutoTooltip title={text} style={styleObj}>
          {text}
        </AutoTooltip>
    );
  });

  //需要换行的特殊字符
  const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  const styleObj={ width: '350px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };
  insThis.voList.setColumnWidth(['paymentTerms'],'350px');
  //处理toolTip换行
  insThis.voList.setColumnTemplate('paymentTerms', (text, record, i,e) => {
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

  insThis.voList.setColumnWidth(['seqNo'],'40px') 
  insThis.voList.setColumnWidth(['capitalDirection','verificationStatus','isDeduct'],'70px')
  insThis.voList.setColumnWidth(['scheduleDate','actualPayDate','isBehalf'],'90px')
}

const _render = () => {
  return (
    <Fieldset legend="资金收付计划">
      <DataTable
        dataFormId="contractledger-FundFundPlan"
        formReady={formReady}
        contextPath="after"
        pageSize={0}
        scroll={{y:700}}
        enableSubTotal
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
