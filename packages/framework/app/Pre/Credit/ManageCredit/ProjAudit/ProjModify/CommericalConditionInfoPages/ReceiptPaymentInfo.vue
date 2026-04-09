<template>
  <component :is='_renderReceiptPaymentInfo'></component>
</template>

<script lang="jsx" setup>

import ReceiptPaymentSingle from './ReceiptPaymentSingle.vue';


const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
_this.pushProjAmt  = props.param.pushProjAmt 
_this.bizType  = props.param.bizType 
const state = reactive({
    readOnly:props.reading,
    bizType:props.param.bizType 
})

const formReady = (voList) => {
  _this.voList = voList
  if(!state.readOnly){
    _this.voList.addButton([
      {
      name: '修改',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyRep
      },
      {
      name: '复制',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: copyRep
      },{
      name: '删除',
      type: 'danger',
      selectBindTip:'至少选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteRep
    }
    ]);
  }

  //需要换行的特殊字符
  const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  const styleObj={ width: '350px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };
  _this.voList.setColumnWidth(['paymentTermsConcat'],'350px');
  //处理toolTip换行
  _this.voList.setColumnTemplate('paymentTermsConcat', (text, record, i,e) => {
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
  _this.voList.setColumnWidth(['termNo'],'40px')
  _this.voList.setColumnWidth(['directionOfPayment','settlementMethod','isSeatBuckle'],'70px')
  _this.voList.setColumnWidth(['isBehalf','clientAccountProvinces'],'80px')
}
const choseOne = (rows) => {
  return rows.length != 1;
}
const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const deleteRep = (rows) => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除收付信息吗?',
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const copyRep = ()=>{
  const selectedRows = _this.voList.getSelectedRows()
  _this.voList.invoke('copyReceiptPayment',{dataList:selectedRows}).then(()=>{
        _this.voList.refresh();
        _this.$Message.success('复制成功');
  }).catch(e=>{
      _this.$Message.error(e.message);
      reject(e)
    });
}

const modifyRep = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<ReceiptPaymentSingle param={{
      id:row.id,
      bizType:state.bizType,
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
  _this.voList.refresh()
}

const _renderReceiptPaymentInfo = () => {
  return (
      <DataTable
         dataFormId="credit-CopyReceiptPaymentInfo"
         formReady={formReady}
         dataReady={dataReady}
         hiddenSerial={true}
         selectionType={"multiple"}
         contextPath={'pre'}
         params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
        reading={state.readOnly}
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

