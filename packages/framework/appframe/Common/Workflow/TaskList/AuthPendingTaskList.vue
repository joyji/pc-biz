<!--
 * @Author: rhuang
 * @Date: 2022-04-18 15:28:20
 * @LastEditTime: 2023-12-07 18:27:52
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: 代办审批任务列表
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {EmebedButton} from "@amix/components"
import WorkflowProcessorConfig from '../Processor.json'

import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  users: Array,
  param: Object
})

_this.users = props.users
_this.operationFunction = {
  code: 'opreate',
  cb: (text, record) => {
    return (
        <EmebedButton
            type="primary"
            icon={'Icon-Btn-Handle2'}
            onClick={() => openWorkflowEditor(record)}
        >
          {langData.base.appframe.common.dealWith}
        </EmebedButton>
    )
  }
}
onMounted(() => {
  document.getElementsByClassName('ant-table-body')[0].style.overflowY = 'hidden'
})

const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.addButton([{
    name: '刷新',
    onClick: () => dataTable.refresh()
  }])
  dataTable.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)
}

const dataReady = (dlist) => {
  dlist.setColumnTemplate('summary', (value, record) => {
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

  _this.$rest.post(`/workflow/process/creatAuthhist/${taskId}/${userId}`)// 先生成 授权操作记录
      .then(() => {
        _this.$rest.get(`/workflow/query/workflowTask/${taskId}`)
            .then((data) => {
              if (data.finishTime) {
                _this.$Message.info('该任务已处理,请刷新页面')
                return ''
              } else {
                // 跟踪任务签收操作
                if (defKey === 'trackTaskSolveFlow') {
                  const params = {
                    taskId: taskId,
                    userId
                  };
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
                      if (record.flowType === 'lite') {
                        _this.$flexTabs.open(`${record.summary}`, 'System/Workflow/LiteflowTaskProcessor', {
                          record,
                          procId: record.procId,
                          param: props.param
                        })
                      } else {
                        _this.$flexTabs.open(`${record.taskName}`, 'Common/Workflow/TaskProcess', {
                          record,
                          preId: props.param.__id
                        })
                      }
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
                        param: props.param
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
      })
}

const taskIsFinished = (record) => {
  const taskId = record.taskId
  _this.$rest.get(`/workflow/query/workflowTask/${taskId}`)
      .then((data) => {
        _this.finishTime = data.finishTime
      })
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-AuthPendingTaskList"
          formReady={formReady}
          dataReady={dataReady}
          params={{users: _this.users}}
          operationFunction={_this.operationFunction}
          pageSize={10}
          showSizeChanger={false}
          showQuickJumper={false}
      />
  )
}
</script>
<style lang="">

</style>
