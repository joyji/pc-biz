<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { openCustDetailPage, openContractDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'businessId', 'chooseRef', 'readOnly']);

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  !props.readOnly && _this.voList.addButton([{
    name: '移出',
    type: 'primary',
    selectBind: true,
    onClick: outRows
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

// 移出
const outRows = () => {
  const rows = _this.voList.getSelectedRows();
  _this.voList.deleteRows(rows).then((res) => {
    if (!res) {
      _this.$Message.error('移出失败');
    } else {
      _this.$Message.success('移出成功');
      // 待选择合同 刷新
      props.chooseRef.value.tableRefresh();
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
    <Fieldset legend={'已选择合同'} showArrow={true} class={'contractAssetChangeRelationChosenList'}>
      <div class="chosenTips">注意：请在【合同变更协议】页签维护所勾选合同的合同变更协议！</div>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeRelationChosenList"
        formReady={formReady}
        contextPath="after"
        params={{businessId: props.businessId}}
      />
      <div class="chosenTips">说明：<br/>1、若本次变更承租人，则可同步更新已勾选合同的承租人！<br/>2、若本次变更实控人，则可同步更新已勾选合同的实控人！</div>
    </Fieldset>
  )
}

defineExpose({
  tableRefresh
})

</script>

<style lang='less'>
.contractAssetChangeRelationChosenList {
  .chosenTips {
    color: #F53F3F;
    margin-top: 10px;
  }
}
</style>
