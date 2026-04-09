
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload} from "@amix/components"

import MutexFlowInfo from './MutexFlowInfo';

let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object,
})
const attrs = useAttrs()
const state = reactive({
  selectedRows: [],
  loading: false,
  listVM: null,
  dataTable: null
})

const dataReady = (vm) => {
  state.listVM = vm
}

const formReady = (vm) => {
  state.dataTable = vm;
  vm.addButton([
    {
      name: "新增",
      icon: 'Icon-Btn-Add-2',
      type: 'primary',
      onClick: addrecord,
    },
    {
      name: "编辑",
      onClick: updaterecord,
    },
    {
      name: "删除",
      selectBind: true,
      onClick: deleterecord,
    },
  ])

}

const addrecord = () => {
  _this.$openModal(<MutexFlowInfo />, {
    defaultButton: true,
    title: "新增流程互斥",
    modelKey: props.param.key,
    refresh:refresh,
    onOk(modal, component, button) {
      component.saveInfo((err, value) => {
        if (!err) {
          // _this.$Message.info('添加成功')
          modal.close();
        } else {
          _this.$Message.error(value)
        }
      });
    },
    onCancel: (a, b) => { },
  });
}


const updaterecord = () => {
  const row = state.dataTable.getSelectedRow()
  _this.$openModal(<MutexFlowInfo />, {
    defaultButton: true,
    title: "修改流程互斥",
    configId: row.id,
    modelKey: props.param.key,
    refresh:refresh,
    onOk(modal, component, button) {
      component.saveInfo((err, value) => {
        if (!err) {
          // _this.$Message.info('添加成功')
          modal.close();
        } else {
          _this.$Message.error(value)
        }
      });
    },
    onCancel: (a, b) => { },
  });
}


const deleterecord = () => {
  const dataList = state.dataTable.getSelectedRows()
  state.dataTable.deleteRows(dataList)

}

const refresh=()=>{
  state.dataTable.refresh()
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-MutexFlowList"
          dataReady={dataReady}
          formReady={formReady}
          params={{
            key: props.param.key,
          }}
      />
  )
}
</script>
<style lang="">
</style>
