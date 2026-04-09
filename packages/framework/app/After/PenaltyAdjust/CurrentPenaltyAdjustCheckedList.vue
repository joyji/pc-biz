<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import CurrentPenaltyAdjustInfo from './CurrentPenaltyAdjustInfo';
import {Currency} from '@amix/components'

let _this  = getCurrentInstance().proxy;

const props = defineProps(['params', 'tableRefresh', 'updatePenaltyAdjustBaseInfo', 'param']);

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addTemplate([
    <div style="font-weight: bold; font-size:18px;margin-right: 20px;">已选数据</div>
  ]);
  if (!props.param.readonly) {
    voList.addButton([{
      name: '修改',
      type: 'primary',
      selectBind: true,
      onClick: handleUpdate
    }, {
      name: '删除',
      selectBind: true,
      onClick: handleDelete
    }]
    )
  }
}
const dataReady = (voList) =>{
  _this.voList.setTableFooter(bodyData => {
      const totalSummarizes =bodyData&& bodyData.summarizes;

      return totalSummarizes ? <tfoot className="summary-footer">
        <tr>
          <td rowSpan={1} colSpan={1} className="header" style={{ textAlign: 'center', }}>{"小计"}</td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.penaltyAmt} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.actualPenalty} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.reductionAmt } decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.penaltyBalance} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalSummarizes.penaltyAdjust} decimalDigits={2} reading />
          </td>
          <td rowSpan={1} colSpan={1} className="header">
          </td>
        </tr>
      </tfoot> : null;
    });
}

const handleUpdate = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<CurrentPenaltyAdjustInfo />, {
    defaultButton: true,
    width: '55%',
    title: '修改罚息减免明细',
    detailId: row.detailId,
    onOk: (modal, compnent, btn) => {
      compnent.handleSave((err, value) => {
        if (!err) {
          adjustCheckedListTableRefresh();
          props.updatePenaltyAdjustBaseInfo && props.updatePenaltyAdjustBaseInfo();
          modal.close();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    }
  });
}

const handleDelete = () => {
  _this.$Modal.confirm({
    title: '提示',
    content: '确认删除吗',
    onOk: () => {
      const row = _this.voList.getSelectedRow();
      _this.voList.deleteRows([row]).then((res) => {
        adjustCheckedListTableRefresh();
        props.tableRefresh();
        props.updatePenaltyAdjustBaseInfo && props.updatePenaltyAdjustBaseInfo();
      });
    },
  });
}

const adjustCheckedListTableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (<DataTable
    dataFormId="penaltyadjust-CurrentCheckedPenaltyAdjustList"
    formReady={formReady}
    dataReady={dataReady}
    contextPath="after"
    hiddenSerial={true}
    params={{ applyId: props.params.applyId }}
  />)
}

defineExpose({
  _this
})
</script>
