<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['showSupplierListSetData']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const save = () => {
  const selectRow = _this.voInfo.getSelectedRow();
  if (!selectRow) {
    _this.$Message.warn(langData.base.app.asset.selectData);
  } else {
    props.showSupplierListSetData(selectRow);
  }
}

const render = () => {
  return (
    <DataTable
      dataFormId="credit-PickSupInfo"
      params={{}}
      formReady={formReady}
      pageSize={10}
      contextPath={"pre"}
      title='请选择供应商'
    />
  )
}

defineExpose({
  save
})
</script>
