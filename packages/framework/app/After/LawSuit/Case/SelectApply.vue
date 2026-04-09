<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;
const props = defineProps({
  close: Function
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('lawsuitObject', (text, record, i) => {
    let objs = [];
    if (record.lawsuitObject !== null && record.lawsuitObject !== undefined){
      objs = record.lawsuitObject.split(",")
    }
    return objs.map((item) => <div>{item}</div>)
  });

  _this.voList.setColumnTemplate('no', (text, record, i) => {
    return <a onClick={() => viewDetail(record,_this)}>{record.no}</a>;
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

const viewDetail = (record,c) => {
  _this.voList.invoke('detail', {
    "lawsuitApplyId": record.lawsuitApplyId
  }).then((value) => {
    c.$flexTabs.open("诉讼申请流程", "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        procId: value.proc_id,
        objectKey: "LawsuitApplyProcess",
        objectNo: value.taskId,
      },
      contextPath: 'After',
      preId: _this.$param().__id,
    })
    props.close && props.close();
  }).catch(e => {
    _this.$Message.error(e.message);
  })

}

const dataReady = (voList) => {
};

const deletelist = () => {
  const selectedRows = _this.voList.getSelectedRows()
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const getSelectData = () => {
  return _this.voList.getSelectedRows()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitcase-selectApply"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{"createBy":_this.$cache.getUser().id}}
      autoScroll={true}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelectData
})
</script>
