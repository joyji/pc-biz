<!--
 * @Author: rhuang
 * @Date: 2022-04-18 15:29:11
 * @LastEditTime: 2023-12-08 10:28:29
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import WorkflowProcessorConfig from '../Processor.json'

import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  setActiveTab: Function,
  param: Object
})
_this.finishTime = null

const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.addButton([{
    name: langData.base.appframe.common.refresh,
    type: 'primary',
    onClick: () => dataTable.refresh()
  }, {
    name: langData.base.appframe.common.batchSubmit,
    selectBind: true,
    type: 'primary',
    onClick: batchSubmit
  }])
  dataTable.setColumnTemplate('opreate', (text, record, i) => {
    if (text === 'view') {
      return (
          <Button
              tableBtn
              title={langData.base.appframe.system.view}
              type='primary'
              icon={'Icon-Table-Download2-Nomal'}
              onClick={() => viewWorkflow(record)}
          />
      )
    } else {
      return (
          <Button
              tableBtn
              title={langData.base.appframe.common.dealWith}
              type='primary'
              icon={'Icon-Btn-Handle2'}
              onClick={() => openWorkflowEditor(record)}
          />
      )
    }
  })
}

const dataReady = (dlist) => {
  dlist.setColumnTemplate('summary', (value, record, index) => {
    const ret = record.curMaxDepth / record.maxDepth * 100
    return (
        <div class='progress-container'>
          <div class='progress-container-value'>{value}</div>
          <div class='progress-container-bar'>
            <div
                style={{width: ret > 100 ? '100%' : ret + '%'}}
                class='progress-container-bar-inner'/>
          </div>
        </div>
    )
  })
}

const openWorkflowEditor = (record) => {
  const defKey = record.procDefKey
  const taskName = record.taskName
  const taskId = record.taskId
  const userId = cache.getUser().id

  const tabs = _this.$flexTabs.getTabs()
  const taskIdArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined).map(item => item.param.record.taskId)
  if (taskIdArr.contains(taskId)) {
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0]
    _this.$flexTabs.open(tabsObj)
    return
  }
  _this.$rest.get(`/workflow/query/workflowTask/${taskId}`)
      .then((data) => {
        if (data.finishTime) {
          _this.$Message.info('该任务已处理,请刷新页面')
          return ''
        } else {
          if (data.assignee !== null && data.assignee !== userId) {
            _this.$Message.info('该任务已被签收,请刷新页面')
            return ''
          }
          const params = {
            taskId,
            userId
          }
          if (data.assignee === null && data.owner === null) { // 防止征求意见 时 被征求人触发签收
            _this.$rest.post('/workflow/task/pageClaimTask',params,undefined,'workflow').then(() => {
              /**
               * 请勿在此写if else
               * 自定义流程处理器请到app/Common/Workflow/Processor.json中配置
               */
              let processorUrl = ''
              WorkflowProcessorConfig.forEach(element => {
                if (element.key && defKey === element.key) {
                  processorUrl = element.processor
                }
              })
              if (processorUrl !== '') {
                _this.$flexTabs.open(taskName, processorUrl, {
                  _tabLeaveConfirm: true,
                  record,
                  preId: props.param.__id
                })
              } else {
                _this.$flexTabs.open(`${record.taskName}`, 'Common/Workflow/TaskProcess', {
                  record,
                  preId: props.param.__id
                })
              }
            })
          } else {
            /**
             * 请勿在此写if else
             * 自定义流程处理器请到app/Common/Workflow/Processor.json中配置
             */
            let processorUrl = ''
            WorkflowProcessorConfig.forEach(element => {
              if (element.key && defKey === element.key) {
                processorUrl = element.processor
              }
            })
            if (processorUrl !== '') {
              _this.$flexTabs.open(taskName, processorUrl, {
                _tabLeaveConfirm: true,
                record,
                preId: props.param.__id
              })
            } else {
              if (record.flowType === 'lite') {
                _this.$flexTabs.open(`${record.summary}`, 'System/Workflow/LiteflowTaskProcessor', {
                  record,
                  procId: record.procId,
                  param
                })
              } else {
                _this.$flexTabs.open(`${record.taskName}`, 'Common/Workflow/TaskProcess', {
                  record,
                  preId: props.param.__id
                })
              }
            }
          }
        }
      })
}

const viewWorkflow = (record) => {
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskList/HistTaskPage', {
    record,
    preId: props.param.__id
  })
}

const taskIsFinished = (record) => {
  const taskId = record.taskId
  _this.$rest.get(`/workflow/query/workflowTask/${taskId}`)
      .then((data) => {
        _this.finishTime = data.finishTime
      })
}

const batchSubmit = () => {
  const rows = _this.voList.getSelectedRows()
  const taskIds = rows.map((row) => row.taskId)
  const params = {
    taskIds
    // userIds: ids,
    // comment: comment
  }

  _this.$Modal.confirm({
    title: langData.base.appframe.common.batchSubmit,
    content: langData.base.appframe.common.confirmToSubmiit + rows.length + langData.base.appframe.common.tasks,
    cancelText: langData.base.appframe.common.cancel,
    okText: langData.base.appframe.common.ok,
    onOk() {
      _this.$rest.post('/workflow/process/batchSubmit', params)
          .then((data) => {
            _this.voList.refresh()
            _this.$Modal.success({
              okText: langData.base.appframe.common.ok,
              title: langData.base.appframe.common.taskSubmit,
              content: langData.base.appframe.common.taskSubmitSuccessful
            })
          }).catch((e) => {
        _this.$Message.error(e.message)
      })
    },
    onCancel() {
      _this.$closeLoading()
    }
  })
}

const render = () => {
  return (
      <DataTable
          dataFormId='workflow-PendingTaskList'
          formReady={formReady}
          dataReady={dataReady}
          selectionType='multiple'
      />
  )
}
</script>
<style lang=''>

</style>
