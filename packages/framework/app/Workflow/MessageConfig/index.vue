
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload} from "@amix/components"

import MessageInfo from './MessageInfo';


let _this  = getCurrentInstance().proxy

const props = defineProps({

})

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
  state.dataTable = vm
  vm.addButton([
    {
      name: "新增",
      icon: 'Icon-Btn-Add-2',
      type: 'primary',
      onClick: addConfig,
    },
    {
      name: "删除",
      selectBind: true,
      onClick: deleteConfig,
    }
  ]);

  state.dataTable.setColumnTemplate('operate', (value, record, index) => {
    return (
        <a onClick={() => updateMessage(record)}>设置</a>
    )
  })

}


const addConfig=()=>{
  _this.$openModal(<MessageInfo />, {
    defaultButton: true,
    title: "新增流程通知设置",
    onOk(modal, component, button) {
      component.saveMessageInfo((err, value) => {
        if (!err) {
          modal.close();
          state.dataTable.refresh();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    },
    onCancel: (a, b) => { },
  });

}


const deleteConfig=()=>{
  const dataList = state.dataTable.getSelectedRows();
  state.dataTable.deleteRows(dataList);

}

const refresh = () => {
  const {refresh} = props
  refresh && refresh()
}

const listRefresh = () => {
  state.listVM && state.listVM.refresh()
}





const updateMessage=(record)=>{
  _this.$openModal(<MessageInfo />, {
    defaultButton: true,
    title: "新增流程通知设置",
    configId: record.configId,
    onOk(modal, component, button) {
      component.saveMessageInfo((err, value) => {
        if (!err) {
          modal.close();
          state.dataTable.refresh();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    },
    onCancel: (a, b) => { },
  });

}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-MessageConfigList"
          dataReady={dataReady}
          formReady={formReady}
          contextPath="workflow"
      />
  )
}
</script>
<style lang="">
</style>
