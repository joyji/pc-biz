<!--新增逾期明细页面-->
<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(['params']);

onMounted(() => {
  console.log("逾期报送详情新增·······")
  console.log(props.params)

})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addTemplate([
    <div style="margin-top:10px">
      <div style="color:red;font-size:12px">
        {'选中某期租金，添加时将该合同名下的所有逾期租金>0、或罚息余额>0的数据添加至任务详情中'}
      </div>

    </div>
  ]);
  _this.voList.addButton(
    []
  )
}

const dataReady = (voList) => {
};

const getSelected = () => {
  return _this.voList.getSelectedRows()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="latesubmission-addLateDetail"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{ contractIds: props.params.contractIds }}
    />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getSelected
})
</script>
