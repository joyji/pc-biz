<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate("operate", (text, record, i) => {
    return (
        <div>
          <a onClick={() => del(record)}> 删除 </a>
        </div>
    )
  })
  _this.volist.setColumnTemplate('taskStatus', (text, record, i) => {
    if (record.taskStatus === '9') {
      return (
          <AutoTooltip title={record.msg}>
            <div class="signStatus" innerHTML={'导出失败'}/>
          </AutoTooltip>
      );
    }

  });

}

const dataReady = (volist) => {
  _this.volist = volist;
}

const del = (record) => {
  if (record) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {
        _this.volist.deleteRows([record]);
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.warn('请选中一条记录');
  }
}

const render = () => {
  return <DataTable
      dataFormId='common-exportingTask'
      formReady={formReady}
      dataReady={dataReady}
      contextPath="config"/>;
}

defineExpose({
  _this
})
</script>


