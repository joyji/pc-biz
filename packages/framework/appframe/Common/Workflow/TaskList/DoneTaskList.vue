<!--
 * @Author: rhuang
 * @Date: 2022-04-18 15:28:42
 * @LastEditTime: 2023-12-08 11:18:19
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {TextArea} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  users: Array,
  param: Object
})

_this.operationFunction = {
  code: 'opreate',
  cb: (text, record) => {
    return (
        <div>
          <Button
              tableBtn
              title={langData.base.appframe.common.detail}
              type={'primary'}
              onClick={() => openWorkflowEditor(record)}
              icon={"Icon-Table-Details-Nomal"}
          />
          <Button
              tableBtn
              title={langData.base.appframe.common.processSchedule}
              type={'primary'}
              onClick={() => openProcInstSchedule(record)}
              icon={"Icon-Btn-Process-4"}
          />
          <Button
              tableBtn
              title={langData.base.appframe.common.withdraw}
              type={'primary'}
              onClick={() => taskRetrieve(record)}
              icon={"Icon-Btn-Withdraw"}
          />
        </div>
    )
  }
}
const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.setColumnTemplate('summary', (value, record, index) => {
    return (
        <a style={{cursor:'pointer'}} onClick={() => openWorkflowEditor(record)}>{value}</a>
    )
  })
  // dataTable.addButton([{
  //   name: langData.base.appframe.common.refresh,
  //   onClick: refresh,
  //   type: 'primary'
  // }])
  // dataTable.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)
}

const refresh = () => {
  _this.voList.refresh()
}

const openProcInstSchedule = (record) => {
  const url = '/diagram-viewer/index.html?processInstanceId=' +
      record.procId + '&processDefinitionId=' + record.procDefId
  _this.$flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url)
}

const openWorkflowEditor = (record) => {
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record,
    preId: props.param.__id
  })
}

const _change = (v) => {
  _this.comment = v
}

const doTaskRetrieve = (procInstId, descTaskDefKey, comment, taskId) => {
  _this.$openLoading()
  _this.$rest.post('/workflow/process/retrieve',
      {procInstId, descTaskDefKey, comment, taskId}).then(() => {
    _this.$closeLoading()
    _this.$Modal.info({
      title: '流程撤回',
      content: '任务撤回成功,请在待办理任务列表中查看!'
    })
    refresh()
    _this.$flexTabs.refresh('Home')
  }).catch((error) => {
    _this.$closeLoading()
    _this.$Modal.error({
      title: '撤回失败',
      content: error.message
    })
  })
}

const taskRetrieveModal = (procInstId, descTaskDefKey, taskId) => {
  _this.$openModal(<TextArea onChange={_change}/>, {
    title: '请输入撤回原因',
    defaultButton: true,
    onOk: (modal, compment, btn) => {
      if (!_this.comment || !_this.comment.replace(/\s+/g, '')) {
        _this.$Modal.error({
          title: '流程撤回',
          content: '意见输入框不能为空'
        })
        btn.setDisabled(false)
        return
      }

      doTaskRetrieve(procInstId, descTaskDefKey, _this.comment.replace(/\s+/g, ''), taskId, btn)
      modal.close()
    }
  })
}

const taskRetrieve = (record) => {
  const taskId = record.taskId
  const procInstId = record.procInstId
  const descTaskDefKey = record.taskDefKey
  taskRetrieveModal(procInstId, descTaskDefKey, taskId)
}

const render = () => {
  return (
      <DataTable
          dataFormId='workflow-DoneTaskList'
          formReady={formReady}
          params={{users: props.users}}
          pageSize={15}
          showSizeChanger={false}
          showQuickJumper={false}
      />

  )
}
</script>
<style lang=''>

</style>
