<template>
  <component :is='_renderReceiptPaymentInfo'></component>
</template>

<script lang="jsx" setup>

import ReceiptPaymentSingle from './ReceiptPaymentSingle.vue';


const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.pushProjAmt  = props.param.pushProjAmt 
insThis.bizType  = props.param.bizType 
onUnmounted(()=>{

})
const state = reactive({
    readOnly:props.reading,
    bizType:props.param.bizType 
})

const formReady = (voList) => {
  insThis.voList = voList
  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '修改',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyRep
      },
      {
      name: '复制',
      type:'primary',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: copyRep
      },{
      name: '删除',
      type:'primary',
      selectBindTip:'至少选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteRep
    }
    ]);
  }

  //需要换行的特殊字符
  const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  const styleObj={ width: '350px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };
  insThis.voList.setColumnWidth(['paymentTermsConcat'],'350px');
  //处理toolTip换行
  insThis.voList.setColumnTemplate('paymentTermsConcat', (text, record, i,e) => {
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

  insThis.voList.setColumnWidth(['termNo'],'40px')
  insThis.voList.setColumnWidth(['directionOfPayment','settlementMethod','isSeatBuckle'],'70px')
  insThis.voList.setColumnWidth(['isBehalf','clientAccountProvinces','clientAccountCity'],'80px')
  insThis.voList.setColumnWidth(['schedulePaymentDates'],'90px')
  insThis.voList.setColumnWidth(['seatBuckleEquipCode'],'110px')

  insThis.voList.setColFixed(["termNo","directionOfPayment","feeType","amount","schedulePaymentDates","settlementMethod"], 'left');
  
}
const choseOne = (rows) => {
  return rows.length != 1;
}
const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const deleteRep = (rows) => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除收付信息吗?',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const copyRep = ()=>{
  const selectedRows = insThis.voList.getSelectedRows()
  insThis.voList.invoke('copyReceiptPayment',{dataList:selectedRows}).then(()=>{
        insThis.voList.refresh();
        _this.$Message.success('复制成功');
  }).catch(e=>{
      _this.$Message.error(e.message);
      reject(e)
    });
}

const modifyRep = () => {
  const row = insThis.voList.getSelectedRow();
  _this.$openModal(<ReceiptPaymentSingle param={{
      id:row.id,
      bizType:state.bizType,
      feeType:row.feeType
      }} />, {
    title:"修改收付信息",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
        component.saveReceiptPaymentSingle((errors, values) => {
          if(!errors){
            modal.close();
          }
          refresh();
        })
    },
    refresh: refresh
  })
}

const pushBizType = (value) =>{
  state.bizType = value
}


const dataReady = (voList) => {
};

const refresh = () => {
  return insThis.voList.refresh()
}

const _renderReceiptPaymentInfo = () => {
  return (
      <DataTable
         dataFormId="credit-ReceiptPaymentInfo"
         formReady={formReady}
         dataReady={dataReady}
         simpleTable={true}
         hiddenSerial={true}
         selectionType={"multiple"}
         params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId,
            taskDefKey:props.param?.workflowTask?.taskDefKey}}
        reading={state.readOnly}
        contextPath={'pre'}
        pageSize={0}
        scroll={{y:700}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  pushBizType
})
</script>
<style lang='less'>
</style>

