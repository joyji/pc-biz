<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Currency } from '@amix/components';


let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId', 'getSubRegionComponent']);

const state = reactive({
  afterDataList: []
});

const formReady = (volist) => {
  _this.volist = volist;
}

const dataReady = (volist) => {
  // 添加总计
  const data = _this?.volist?.getData();
  if (data?.length > 0) {
    _this?.volist?.setTableFooter(bodyData => {
      const totalSummarizes = bodyData?.totalSummarizes;
      return totalSummarizes ? <tfoot className="summary-footer">
        <tr>
          <td rowSpan={1} colSpan={1} className="header" style={{ textAlign: 'center', }}>{"合计"}</td>
          <td rowSpan={1} colSpan={1} className="header">-</td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.totalAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.payCapital} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.payInterest} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.receivedSilverAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">-</td>
        </tr>
      </tfoot> : null;
    });
  }
  _this.volist.setColumnWidth(['silverRemainingTerm'], '120px');
}

const onBeforeRenderData = (d) => {
  state.afterDataList = d;
  showHighlight();
}

const setHighlight = () => {
  showHighlight();
}

const showHighlight = () => {
  // 相较于变更前，有差异的租金计划期次，系统高亮显示
  // 租金计划: 计划日期 payDate  应收租金 totalAmt  应收本金 payCapital 应收利息 payInterest  收到银票金额 receivedSilverAmt 银票剩余期限（月） silverRemainingTerm
  // 租金/资金计划（变更前）租金计划: 计划日期 scheduleDate  应收租金 scheduleAmt  应收本金 capitalAmt 应收利息 interestAmt  收到银票金额 receivedSilverAmt  银票剩余期限（月）silverRemainingTerm 
  const d = state.afterDataList;
  const colorObj = { background:'#ffece8 !important' };
  d.length && d.forEach((item, i) => {
    const planList = props.getSubRegionComponent('ContractTerminatePlanList');
    const rentBeforeData = planList?.rentBeforeListRef?.state.dataList;
    const itemArr = [];
    const styleArr = [];
    if (rentBeforeData && rentBeforeData.length) {
      const hasItem = rentBeforeData.filter(k => k.seqNo === item.times);
      if (hasItem.length > 0) {
        // 不同的数据高亮
        // 计划日期
        (new Date(item.payDate).getTime() !== new Date(hasItem[0].scheduleDate).getTime()) && itemArr.push(item);
        (new Date(item.payDate).getTime() !== new Date(hasItem[0].scheduleDate).getTime()) && styleArr.push('payDate');
        // 应收租金
        (item.totalAmt !== hasItem[0].scheduleAmt) && itemArr.push(item);
        (item.totalAmt !== hasItem[0].scheduleAmt) && styleArr.push('totalAmt');
        // 应收本金
        (item.payCapital !== hasItem[0].capitalAmt) && itemArr.push(item);
        (item.payCapital !== hasItem[0].capitalAmt) && styleArr.push('payCapital');
        // 应收利息
        (item.payInterest !== hasItem[0].interestAmt) && itemArr.push(item);
        (item.payInterest !== hasItem[0].interestAmt) && styleArr.push('payInterest');
        // 收到银票金额
        ((item.receivedSilverAmt ? item.receivedSilverAmt : 0) !== hasItem[0].receivedSilverAmt) && itemArr.push(item);
        ((item.receivedSilverAmt ? item.receivedSilverAmt : 0) !== hasItem[0].receivedSilverAmt) && styleArr.push('receivedSilverAmt');
        // 银票剩余期限（月）
        ((item.silverRemainingTerm ? item.silverRemainingTerm : 0) !== hasItem[0].silverRemainingTerm) && itemArr.push(item);
        ((item.silverRemainingTerm ? item.silverRemainingTerm : 0) !== hasItem[0].silverRemainingTerm) && styleArr.push('silverRemainingTerm');
        // 有差异的行数据
        const arr = [...new Set([...itemArr])];
        // 有差异的列名
        const newStyleArr = [...new Set(styleArr)];
        if (arr && arr.length) _this.volist && _this.volist.setCellsStyle(arr, newStyleArr, colorObj);
      } else {
        // 变更前中没有 租金计划有 说明是新增的数据 高亮整行
        _this.volist && _this.volist.setRowStyle(item.__key, colorObj);
      }
    }
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return (
    <DataTable
      style={{ maxHeight: '290px', overflowY: 'auto' }}
      dataFormId="terminate-ContractTerminateRentList"
      params={{ newContractApplyId: props.newContractApplyId }}
      formReady={formReady}
      dataReady={dataReady}
      onBeforeRenderData={onBeforeRenderData}
      contextPath="after"
      hiddenSerial={true}
      pageSize={0}
      scroll={{y:240}}
    />
  )
}

defineExpose({
  tableRefresh,
  _this,
  setHighlight
})

</script>
