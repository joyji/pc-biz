<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { openCustDetailPage, openContractDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'businessId', 'contractApplyId', 'chosenRef', 'readOnly']);

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  !props.readOnly && _this.voList.addButton([{
    name: '移入',
    type: 'primary',
    selectBind: true,
    onClick: inRows
  }]);
  // 承租人 custName
  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toCustNameBefore(record)}>{text}</a>;
  });
  // 实控人 actualControllerName
  _this.voList.setColumnTemplate('actualControllerName', (text, record, i) => {
    return <a onClick={() => toActualControllerBefore(record)}>{text}</a>;
  });
  // 业务合同编号 contractNo
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => toContractDetail(record)}>{text}</a>;
  });
}

// 移入
const inRows = () => {
  const rows = _this.voList.getSelectedRows();
  _this.voList.saveData(rows).then((res) => {
    if (!res) {
      _this.$Message.error('移入失败');
    } else {
      _this.$Message.success('移入成功');
      // 已选择合同 刷新
      props.chosenRef.value.tableRefresh();
      tableRefresh();
    }
  });
}

const toContractDetail = (record) => {
  openContractDetailPage(_this, record.contractId, '1', true);
}

const toCustNameBefore = (record) => {
  openCustDetailPage(_this, record.custId, true);
}

const toActualControllerBefore = (record) => {
  openCustDetailPage(_this, record.actualControllerId, true);
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <Fieldset legend={'待选择合同'} showArrow={true}>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeRelationChooseList"
        formReady={formReady}
        contextPath="after"
        params={{businessId: props.businessId, contractApplyId: props.contractApplyId}}
      />
    </Fieldset>
  )
}

defineExpose({
  tableRefresh
})

</script>
