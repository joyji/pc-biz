<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Message } from '@amix/components/src/index';
import CurrentPenaltyAdjustCheckedList from './CurrentPenaltyAdjustCheckedList';
import {Currency} from '@amix/components'

let _this  = getCurrentInstance().proxy;

const props = defineProps(['param', 'updatePenaltyAdjustBaseInfo']);

const state = reactive({});

const myCheckList = ref(null);

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addTemplate([
    <div style="font-weight: bold; font-size:18px;margin-right: 20px;">未选数据</div>
  ]);
  if (!props.param.readonly) {
    voList.addButton([{
      name: '添加',
      type: 'primary',
      selectBind: true,
      onClick: handleAdd
    }]);
  }
}


const dataReady = (voList) =>{
  _this.voList.setTableFooter(bodyData => {
    
      const totalSummarizes = bodyData&& bodyData.summarizes;

      return totalSummarizes ? <tfoot className="summary-footer">
        <tr>
          <td rowSpan={1} colSpan={1} className="header" style={{ textAlign: 'center', }}>{"小计"}</td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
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
        </tr>
      </tfoot> : null;
    });
}

const handleAdd = () => {
  const selectedRows = _this.voList.getSelectedRows();
  const penaltyBalanceRows = selectedRows.filter(item => item.penaltyBalance === 0);
  if (penaltyBalanceRows && penaltyBalanceRows.length > 0) {
    Message.error('请不要选择罚息余额为0的租金计划');
    return;
  }
  const currentOverageRows = selectedRows.filter(item => item.currentOverage > 0);
  if (currentOverageRows && currentOverageRows.length > 0) {
    Message.error('请不要选择未回笼的租金计划');
  }

  selectedRows.forEach(element => {
    element.applyId = props.param.applyId;
    element.contractId = props.param.contractId;
  });
  myCheckList.value._this.voList.saveData(selectedRows).then((res) => {
    Message.success('生成罚息减免回笼明细成功！');
    tableRefresh();
    myCheckList.value._this.voList.refresh();
    props.updatePenaltyAdjustBaseInfo && props.updatePenaltyAdjustBaseInfo();
  });
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <>
      <DataTable
        dataFormId="penaltyadjust-CurrentPenaltyAdjustList"
        selectionType='multiple'
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        hiddenSerial={true}
        params={{ contractId: props.param.contractId, applyId: props.param.applyId }}
      />
      <CurrentPenaltyAdjustCheckedList ref={myCheckList}
        params={{ applyId: props.param.applyId }}
        param={{ readonly: props.param.readonly }}
        tableRefresh={tableRefresh}
        updatePenaltyAdjustBaseInfo={props.updatePenaltyAdjustBaseInfo} />
    </>
  )
}
</script>
