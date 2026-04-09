<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps({})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
};

const getSelected = () => {
  const selectedRows = _this.voList.getSelectedRows()
  return selectedRows
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTablePicker
      dataFormId="cust-all_lawsuitApply_obj"
      pageSize={10}
      // dataReady={custDataReady}
      contextPath={'cust'}
      title='选择客户'
      onOk={(e, row) => {
        console.log(JSON.stringify(row) + "====================")
        // row && _this.voInfo.setData({
        //
        // });
        const cust = row;
        if (cust === undefined || cust === null) {
          _this.$Message.warn("请选择一行数据进行操作");
        } else {
          modal.close()  // 请求成功处理"
        }
      }}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>
