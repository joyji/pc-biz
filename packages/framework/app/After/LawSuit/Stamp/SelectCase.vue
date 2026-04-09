<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps(["stampId"]);

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    []
  )

  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewCaseDetail(record)}>{record.caseNo}</a>;
  });

  _this.voList.setColumnTemplate('contractNo',(text)=>{
    if(!text){
      return '--'
    }
    if(text.split(',').length>1){
      return <Tooltip title={text}>{text.split(',').splice(0,1).join(',')+'...'}</Tooltip>
    }
    return text
  })
}

const viewCaseDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    // preId: props.param.__id,
    caseId: record.caseId,
    readOnly:true
  });
  _this.$emit('closeSelectCaseModel')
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
  return _this.voList.getSelectedRows()
}
const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitstamp-selectCase"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{"createBy":_this.$cache.getUser().id,stampId: props.stampId}}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getData
})
</script>
