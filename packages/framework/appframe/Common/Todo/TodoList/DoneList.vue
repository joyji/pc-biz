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

import WorkflowProcessorConfig from '../../Workflow/Processor.json'
let _this  = getCurrentInstance().proxy
const props = defineProps({
  users: Array,
  param: Object,
  contextPath:String
})

_this.operationFunction = {
  code: 'operate',
  cb: (text, record, i) => {
    return (
        <div>
          <Button
              tableBtn
              type="primary"
              title={langData.base.appframe.common.detail}
              onClick={() => openWorkflowEditor(record)}
              icon={"Icon-Table-Details-Nomal"}
          />
          <Button
              tableBtn
              type="primary"
              title={langData.base.appframe.common.processSchedule}
              onClick={() => openProcInstSchedule(record)}
              icon={"Icon-Table-Process2-Nomal"}
          />
          <Button
              tableBtn
              type="primary"
              title={langData.base.appframe.common.withdraw}
              onClick={() => taskRetrieve(record)}
              icon={"Icon-Table-Withdraw-Nomal"}
          />
        </div>
    )
  }
}
const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.addButton([{
    name: langData.base.appframe.common.refresh,
    type: 'primary',
    onClick: refresh
  }])
  dataTable.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)
}

const refresh = () => {
  _this.voList.refresh()
}

const openProcInstSchedule = (record) => {
  let processor = WorkflowProcessorConfig.find(item=>item.key===record.objectKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  const url = '/diagram-viewer/index.html?processInstanceId=' +
      record.approvalNo + '&processDefinitionId=' + record.procDefId
  _this.$flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url,{},contextPath)
}

const openWorkflowEditor = (record) => {
  const todoType = record.todoType;
  const objectNo = record.objectNo;
  const objectKey = record.objectKey;
  let processor = WorkflowProcessorConfig.find(item=>item.key===objectKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  if (todoType === "task") {
    rest.get(`/todo/taskParam/${todoType}/${objectNo}`,{},{},contextPath).then(ret => {
      _this.$flexTabs.open(`${record.todoDesc}`, 'Common/Todo/TodoTaskProcess/HistTodoPage', {
        record: {...ret, todoId: record.todoId},
        preId: _this.$param().__id,
        contextPath:contextPath
      });
    })
  } else {
    _this.$flexTabs.open(`${record.todoDesc}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
      record,
      preId: _this.$param().__id,
      contextPath:contextPath
    });
  }
}

const _change = (v) => {
  _this.comment = v
}

const doTaskRetrieve = (procInstId, descTaskDefKey, comment, taskId,bnt,objectKey) => {
  let processor = WorkflowProcessorConfig.find(item=>item.key===objectKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  _this.$openLoading()
  _this.$rest.post('/workflow/process/retrieve',
      {procInstId, descTaskDefKey, comment, taskId},{},contextPath).then((result) => {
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

const taskRetrieveModal = (procInstId, descTaskDefKey, taskId,objectKey) => {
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

      doTaskRetrieve(procInstId, descTaskDefKey, _this.comment.replace(/\s+/g, ''), taskId, btn,objectKey)
      modal.close()
    }
  })
}

const taskRetrieve = (record) => {
  const taskId = record.objectNo
  const procInstId = record.procInstId
  const descTaskDefKey = record.taskDefKey
  const objectKey = record.objectKey
  taskRetrieveModal(procInstId, descTaskDefKey, taskId,objectKey)
}

const render = () => {
  return (
      <DataTable
          dataFormId='common-DoneList'
          formReady={formReady}
          params={{users: props.users}}
          operationFunction={_this.operationFunction}
          pageSize={10}
          showSizeChanger={false}
          showQuickJumper={false}
          contextPath={props.contextPath}
      />
  )
}
</script>
<style lang=''>

</style>
