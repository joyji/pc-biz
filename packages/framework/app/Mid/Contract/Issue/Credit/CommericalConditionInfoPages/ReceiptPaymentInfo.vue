<template>
  <component :is="_renderReceiptPaymentInfo"></component>
</template>

<script lang="jsx" setup>

import ReceiptPaymentSingle from "./ReceiptPaymentSingle.vue";
import {onUnmounted} from "vue";

const props = defineProps(["param", "reading","getSubRegionComponent","simpleTable",'compareL','compareR','compareId','showDiff','compare','originalContractApplyId','isChange','isCompare','contractApplyId','ready']);
let _this  = getCurrentInstance().proxy;
let insThis = {}
insThis.projManageId = props.param.projManageId;
insThis.relationType = props.param.relationType;
insThis.relationId = props.param.relationId;
insThis.pushProjAmt = props.param.pushProjAmt;

const state = reactive({
  readOnly: props.reading,
  isReady:false
});

//需要换行的特殊字符
const newLineWords=['②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
const styleObj={ width: '350px', whiteSpace:'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',wordBreak:'break-word' };

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})
const formReady = (voList) => {
  insThis.voList = voList;
  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '修改',
      selectBindTip:'未选择数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyRep
      }
    ]);
  }
  insThis.voList.setColumnWidth(['paymentTermsConcat'],'350px');
  //处理toolTip换行
  insThis.voList.setColumnTemplate('paymentTermsConcat', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    let toolTipStr=text;
    return (
      <AutoTooltip title={toolTipStr} overlayStyle={{whiteSpace:'pre-wrap'}}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    );
  });

  insThis.voList.setColumnWidth(['seqNo'],'40px')
  insThis.voList.setColumnWidth(['directionOfPayment','settlementMethod','isSeatBuckle'],'70px')
  insThis.voList.setColumnWidth(['isBehalf','clientAccountProvinces'],'80px')
};

const dataReady = (voList) => {
  state.isReady = true;
  props.ready&&props.ready()
  if(props.showDiff) {
    insThis.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        insThis.voList.setRowClass(record.compareKey, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete'){
        insThis.voList.setRowClass(record.compareKey, 'ro-table-diff-delete')
      }
    })
  }
};

const choseOne = (rows) => {
  return rows.length != 1;
}

const modifyRep = () => {
  const row = insThis.voList.getSelectedRow();
  _this.$openModal(<ReceiptPaymentSingle param={{
      ...props,
      id:row.id,
      versionId:row.versionId,
      feeType:row.capitalScheduleType
      }} />, {
    title:"修改收付信息",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
        component.saveReceiptPaymentSingle((errors, values) => {
          if(!errors){
            modal.close();
            props.getSubRegionComponent&&props.getSubRegionComponent('businessInfo')&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo()

          }
          refresh();
        })
    },
    refresh: refresh
  })
}

const deleteReceiptPaymentInfo = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows);
    },
    onCancel() {},
  });
};

const refresh = () => {
  insThis.voList.refresh();
};
//文本toolTip 自定义换行
const _renderReceiptPaymentInfo = () => {
  return (
    <DataTable
      dataFormId="contractissue-ReceiptPaymentInfo"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="mid"
      params={{
        isChange: props.isChange,
        originalContractApplyId: props.originalContractApplyId,
        contractApplyId: props.contractApplyId? props.contractApplyId: props?.param?.contractApplyId
      }}
      reading={state.readOnly}
      simpleTable={props.simpleTable}
      majorKey="compareKey"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      enableTotal
      pageSize={0}
      scroll={{y:700}}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  isReady:()=>state.isReady
});
</script>
<style lang="less"></style>
