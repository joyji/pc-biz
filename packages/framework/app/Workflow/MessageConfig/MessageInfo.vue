
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload} from "@amix/components"



let _this  = getCurrentInstance().proxy

const props = defineProps({
  configId:String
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

const saveMessageInfo = (cb) => {
  state.dataTable.saveData((err, value) => {
    if (!err) {
      cb && cb();
    }
  });

}

const formReady = (vm) => {
  state.dataTable = vm
  state.dataTable.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="workflow-DesignerModelList"
            pageSize={10}
            params={{key: props.modelKey}}
            title = '请选择互斥流程'
            onOk={(e, row) => {
              row && state.dataTable.setData({
                name: row.name,
                procDefKey:row.modelKey
              });
            }}
        />
    );
  });
}

const refresh = () => {
  const {refresh} = props
  refresh && refresh()
}

const listRefresh = () => {
  state.listVM && state.listVM.refresh()
}

defineExpose({ saveMessageInfo })

const render = () => {
  return (
      <DetailInfo
          dataFormId="workflow-MessageConfigInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{
            configId: props.configId,
          }}
          contextPath="workflow"
      />
  )
}
</script>
<style lang="">
</style>
