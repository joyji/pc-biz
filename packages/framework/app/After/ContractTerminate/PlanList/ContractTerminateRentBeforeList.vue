<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Currency } from '@amix/components';

let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId','newContractApplyId', 'getSubRegionComponent']);

const state = reactive({
  dataList: []
});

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
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.scheduleAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.capitalAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.interestAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualPayamt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualCapital} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualInterest} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header" />
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.rentLeft} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.capitalLeft} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.interestLeft} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.penaltyAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualPenalty} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.penaltyLeft} decimalDigits={2} reading />
          </td>
        </tr>
      </tfoot> : null;
    });
  }

  _this.volist.setColumnWidth(['actualPayDate'], '80px');

  // 调用 申请信息中的租金计划的 setHighlight 函数
  const terminateBase = props.getSubRegionComponent('ContractTerminateBaseInfo');
  terminateBase?.contractTerminatePlanListRef?.contractTerminateRentListRef?.setHighlight();
}

const onBeforeRenderData = (d) => {
  state.dataList = d
}

const render = () => {
  return (
    <Fieldset legend={"租金计划（变更前）"} showArrow={true}>
      <DataTable
        dataFormId="terminate-ContractTerminateRentBeforeList"
        params={{ contractApplyId: props.contractApplyId,newContractApplyId:props.newContractApplyId }}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
        hiddenSerial={true}
      />
    </Fieldset>
  )
}

defineExpose({
  _this,
  state
})
</script>
