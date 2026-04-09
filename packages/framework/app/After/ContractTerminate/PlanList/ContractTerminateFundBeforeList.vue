<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Currency } from '@amix/components';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId','newContractApplyId', 'getSubRegionComponent']);

const styleObj = {display: 'inline-block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'};

const state = reactive({
  dataList: []
});

const formReady = async (volist) => {
  _this.volist = volist;

  _this.volist.setColumnTemplate('paymentTerms', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={styleObj} >
            {text}
          </div>
        </AutoTooltip>
    );
  });

}
const dataReady = (volist) => {
  _this.volist = volist;
  // 添加总计
  const data = _this?.volist?.getData();
  if (data?.length > 0) {
    _this?.volist?.setTableFooter(bodyData => {
      const totalSummarizes = bodyData?.totalSummarizes;
      return totalSummarizes ? <tfoot className="summary-footer">
        <tr>
          <td rowSpan={1} colSpan={1} className="header">{"合计"}</td>
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.scheduleAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualPayamt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.leftMoney} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header" />
        </tr>
      </tfoot> : null;
    });
  }

  // 调用 终止方案中变更项的 settlementPlanReady 函数
  const terminateBase = props.getSubRegionComponent('ContractTerminateBaseInfo');
  const settlementPlanRef = terminateBase && terminateBase.contractSettlementPlanRef;
  settlementPlanRef && settlementPlanRef.settlementPlanReady();
  _this.volist.setColumnWidth(['capitalDirection', 'isDeduct', 'isBehalf'], '80px');
  _this.volist.setColumnWidth(['seqNo'], '40px');
  // 调用 申请信息中的资金收付计划的 showHighlight 函数
  terminateBase?.contractTerminatePlanListRef?.contractTerminateFundListRef?.setHighlight();
}

const onBeforeRenderData = (d) => {
  state.dataList = d
}

const render = () => {
  return (
    <Fieldset legend={"资金收付计划（变更前）"} showArrow={true}>
      <DataTable
        dataFormId="terminate-ContractTerminateFundBeforeList"
        params={{ contractApplyId: props.contractApplyId ,newContractApplyId:props.newContractApplyId}}
        formReady={formReady}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
  )
}

defineExpose({
  _this,
  state
})
</script>
