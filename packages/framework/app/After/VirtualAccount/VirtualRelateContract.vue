<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>

const _this = getCurrentInstance().proxy;

const formReady = async (voList) => {
  _this.voList = voList;
}

const save = (cb) => {
  const rows = _this.voList.getSelectedRows();
  if (!rows.length) {
    _this.$Message.error('请至少选中一条合同');
  } else {
    cb && cb(rows);
  }
}

const render = () => {
  return <div>
    <DataTable dataFormId="virtualaccount-OpenAccountContractList"
      formReady={formReady}
      contextPath="after"
      selectionType={'multiple'}
      pageSize={10} 
    />
  </div>;
}

defineExpose({
  save
})
</script>
