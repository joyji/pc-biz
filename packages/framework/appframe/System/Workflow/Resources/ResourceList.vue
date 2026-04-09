<!--
 * @Author: rhuang
 * @Date: 2022-05-07 09:32:37
 * @LastEditTime: 2023-12-07 18:41:41
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ResourceInfo from './ResourceInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  activeTab: String,
  procDefKey: String,
  contextPath:String,
})
const state = reactive({
  procDefKey: null,
  resourceId: null
})

const dataReady = (resourceVoList) => {
  if (props.activeTab === 'resourceList' && resourceVoList.getData() && !resourceVoList.getData().length && props.procDefKey) {
    _this.$Modal.confirm({
      title: langData.base.appframe.system.resourceInitialization,
      content: langData.base.appframe.system.noFoundationResourceUnderProcess,
      onOk: () => {
        _this.$rest.post(`/workflow/resource/initResource/${props.procDefKey}`)
            .then((res) => {
              _this.$Message.info(langData.base.appframe.system.initializeResourceSuccess)
              resourceListRefresh()
            }).catch((error) => {
          _this.$Modal.info({
            content: error.message
          })
        })
      },
      onCancel: () => {
        _this.$Notify.info(langData.base.appframe.system.initializeResourcesNotLoaded, langData.base.appframe.system.cancelSuccess)
      }
    })
  }
}

const selectOneRow = (key, rows) => {
  if (rows[0]) {
    state.procDefKey = rows[0].procDefKey
    state.resourceId = rows[0].resourceId
  }
}

const resourceFormReady = (resourceVoList) => {
  _this.resourceVoList = resourceVoList
  _this.resourceVoList.addButton([{
    type: 'primary',
    name: langData.base.appframe.system.add,
    icon: 'Icon-Btn-Add-2',
    onClick: addResource
  }, {
    name: langData.base.appframe.system.detail,
    selectBind: true,
    onClick: updateResource
  }, {
    name: langData.base.appframe.system.delete,
    selectBind: true,
    danger: true,
    onClick: deleteResource
  }])
}

const resourceListRefresh = () => {
  _this.resourceVoList && _this.resourceVoList.refresh()
}

const addResource = () => {
  _this.$openModal(<ResourceInfo contextPath={props.contextPath}
  />, {
    title: langData.base.appframe.system.addResourceInformation,
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close()
        }
      })
    },
    resourceListRefresh,
    procDefKey: props.procDefKey,
    resourceId:null
  })
}

const updateResource = () => {
  const selectRow = _this.resourceVoList.getSelectedRow()
  _this.$openModal(<ResourceInfo contextPath={props.contextPath}/>, {
    title: langData.base.appframe.system.resourceInformationDetail,
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close()
        }
      })
    },
    resourceListRefresh,
    procDefKey: props.procDefKey,
    resourceId: selectRow && selectRow.resourceId
  })
}

const deleteResource = () => {
  const selectedRows = _this.resourceVoList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.resourceVoList.deleteRows(selectedRows)
    }
  })
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-WorkflowResourceList"
          dataReady={dataReady}
          formReady={resourceFormReady}
          onSelectRow={selectOneRow}
          params={{procDefKey: props.procDefKey}}
          contextPath={props.contextPath}
      />
  )
}
</script>
<style lang="">

</style>
