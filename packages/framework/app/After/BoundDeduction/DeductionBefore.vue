<template>
  <component :is='_renderdeductionBefore'></component>
</template>

<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps({
  parentMethod: {
    type: Function,
    required: true
  },
  contractId: {
    type: String,
    required: true
  },
  getModal: {
    type: Function
  },
  seqNo: {
    type: String,
    required: true
  }
});

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      name: '抵扣',
      onClick: decuctionHandle
    }
  ]);
}
const decuctionHandle = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    if (selectedRows.length > 1) {
      _this.$Message.info("仅可选择一条数据")
      return;
    }
    if (selectedRows[0].unpaidAmt <= 0) {
      _this.$Message.info("该保证金无剩余可抵扣金额");
      // _this.$Message.info("回笼租金大于期项为【"+props.seqNo+"】的剩余可抵扣保证金，请调整！")
      return;
    }
    props.getModal().close()
    props.parentMethod(selectedRows[0])
  } else {
    _this.$Notify.error('请选择要抵扣的保证金计划!');
  }
}
const _renderdeductionBefore = () => {
  return (
    <DataTable
      dataFormId="bounddeduction-deductibleBound"
      formReady={formReady}
      contextPath="after"
      selectionType="multiple"
      params={{ contractId: props.contractId }}
    />
  )
}
</script>
