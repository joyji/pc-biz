<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    []
  )

  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewDetail(record)}>{record.caseNo}</a>;
  });

}

const viewDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    // preId: props.param.__id,
    caseId: record.caseId,
    readOnly:true
  });
  _this.$emit('closeSelectFeeModel')
}


const dataReady = (voList) => {
};

const deletelist = () => {
  const selectedRows = _this.voList.getSelectedRows()

}

const tableRefresh = () => {
  _this.voList.refresh()
}

const getData = () => {
  return _this.voList.getSelectedRows();
}
const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitfeemanage-selectFee"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{"createBy":_this.$cache.getUser().id}}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getData
})
</script>
