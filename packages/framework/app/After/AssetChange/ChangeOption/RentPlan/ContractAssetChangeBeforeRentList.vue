<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Currency } from '@amix/components';

const props = defineProps(['contractApplyId', 'afterRentListRef', 'afterConditionInfoRef', 'termChangeInfoRef', 'readOnly']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const dataReady = () => {
  // 初始化 租金计划
  props?.afterConditionInfoRef?.value?.afterRentListChangeReady();
  // 变更信息 
  const termChangeInfoVoinfo = props?.termChangeInfoRef?.value?._this?.voInfo;
  // 变更起始日 changeStartDate
  const remainTermV = termChangeInfoVoinfo?.getValue('remainTerm');
  !props?.readOnly && props?.termChangeInfoRef?.value?.remainTermChange(remainTermV);
  setTotal();
  _this.voInfo.setColumnWidth(['receivedSilverAmt', 'silverRemainingTerm', 'interestAdjustRatio', 'interestAdjustAmt'], '110px');
}

const onBeforeRenderData = (d) => {
  // 调用 变更后租金计划的 setHighlight 函数
  props?.afterRentListRef?.value?.setHighlight(d);
}

// 添加总计
const setTotal = () => {
  const data = _this?.voInfo?.getData();
  if (data?.length > 0) {
    _this.voInfo.setTableFooter(bodyData => {
      const totalSummarizes = bodyData?.totalSummarizes;
      const columnsL = _this?.voInfo?.getColumns()?.length; // 获取列数
      return totalSummarizes ? <tfoot className="summary-footer-new">
        <tr>
          {
            new Array(columnsL).fill(1).map((item, i) => {
              if (i === 0) {
                return <td rowSpan={1} colSpan={2} className="header" style={{ textAlign: 'center', }}>{"合计"}</td>
              } else if (i === 1) {
                return ''
              } else if (i === 2) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.totalAmt} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 3) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.payCapital} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 4) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.payInterest} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else if (i === 5) {
                return <td rowSpan={1} colSpan={1} className="header" style={{fontWeight: 'bold'}}>
                  <Currency value={totalSummarizes.receivedSilverAmt} decimalDigits={2} reading valuenullholder={''} isTable />
                </td>
              } else {
                return <td rowSpan={1} colSpan={1} className="header">--</td>
              }
            })
          }
        </tr>
      </tfoot> : null;
    });
  }
}

const render = () => {
  return (
    <div style="overflow-y:auto; max-height: 290px;">
      <DataTable
        class="rentTable"
        dataFormId="assetchange-ContractAssetChangeBeforeRentList"
        formReady={formReady}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        hiddenSerial={true}
        params={{contractApplyId: props.contractApplyId}}
        pageSize={0}
        scroll={{y:240}}
      />
    </div>
  )
}

defineExpose({
  _this,
  setTotal
})

</script>

<style lang="less">
  .rentTable table {
    border-bottom: 1px solid #f0f0f0;
  }
</style>
