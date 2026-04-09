<!--
 * @Author: rhuang
 * @Date: 2022-05-07 09:32:22
 * @LastEditTime: 2023-12-08 10:38:49
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ParamInfo from './ParamInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  procDefKey: String,
  contextPath:String,
})
const state = reactive({
  bomId: null
})

const paramFormReady = (paramVoList) => {
  _this.paramVoList = paramVoList
  _this.paramVoList.addButton([{
    type: 'primary',
    name: langData.base.appframe.system.add,
    icon: 'Icon-Btn-Add-2',
    onClick: addParams
  }, {
    name: langData.base.appframe.system.detail,
    selectBind: true,
    onClick: editParams
  }, {
    name: langData.base.appframe.system.delete,
    selectBind: true,
    danger: true,
    onClick: deleteParams
  }])
}

const paramDataReady = (paramVoList) => {
  _this.paramVoList = paramVoList
}

const paramListRefresh = () => {
  _this.paramVoList && _this.paramVoList.refresh()
}

const addParams = () => {
  _this.$openModal(<ParamInfo contextPath={props.contextPath}/>, {
    title: langData.base.appframe.system.addParameterInformation,
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close()
        }
      })
    },
    paramListRefresh,
    procDefKey: props.procDefKey,
  })
}
const editParams = () =>{
  const selectRow = _this.paramVoList.getSelectedRow()
  _this.$openModal(<ParamInfo contextPath={props.contextPath}/>, {
    title: selectRow && selectRow.bomId ? langData.base.appframe.system.parameterInformationDetail : langData.base.appframe.system.addParameterInformation,
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close()
        }
      })
    },
    paramListRefresh,
    procDefKey: props.procDefKey,
    bomId: selectRow && selectRow.bomId
  })
}
const deleteParams = () => {
  const selectedRows = _this.paramVoList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.paramVoList.deleteRows(selectedRows)
    }
  })
}

const render = () => {
  console.log(props)
  return (
      <DataTable
          dataFormId="workflow-WorkflowParamsList"
          params={{
            procDefKey: props.procDefKey,
            bomId: state.bomId
          }}
          formReady={paramFormReady}
          dataReady={paramDataReady}
          contextPath={props.contextPath}
      />
  )
}
</script>
<style lang="">

</style>
