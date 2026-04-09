<!--
 * @Author: rhuang
 * @Date: 2022-05-09 09:40:15
 * @LastEditTime: 2023-12-07 18:40:45
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {Dropdown, Menu, TextArea} from "@amix/components"
import * as rest from '@/lib/rest'
import * as TaskResolve from '../../../Common/Workflow/TaskProcess/TaskResolve'
import TaskSelectForJump from '../../../Common/Workflow/WorkflowTaskProcessor/TaskSelectForJump'
import TaskSelect from '../../../Common/Workflow/WorkflowTaskProcessor/TaskSelect'

import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  refresh: Function,
  param: Object,
  callBack: Function
})
const state = reactive({
  message: langData.base.appframe.system.systemAdminSubmitTasks,
  selectData: {}
})

const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.setColumnTemplate('operate', (text, record, i) => {
    // 判断任务是否结束
    if (!record.finishTime) {
      return (
          <div>
            <Dropdown overlay={
              <Menu>
                <Menu.Item><Button onClick={() => taskProcess(record)}><Icon
                    type='stepforward'/>{langData.base.appframe.system.taskSubmitted}</Button></Menu.Item>
                <Menu.Item><Button onClick={() => taskForward(record)}><Icon
                    type='forward'/>{langData.base.appframe.system.nodesForward}</Button></Menu.Item>
                <Menu.Item><Button onClick={() => taskBackward(record)}><Icon
                    type='banckward'/>{langData.base.appframe.system.nodeBack}</Button></Menu.Item>
                <Menu.Item><Button onClick={() => taskAbolish(record)}><Icon
                    type='delete'/>{langData.base.appframe.system.processInvalid}</Button></Menu.Item>
              </Menu>
            }>
              <Button><Icon type='tool'/>{langData.base.appframe.system.taskProcessing}</Button>
            </Dropdown>
            <Button onClick={() => queryCandidate(record)}><Icon
                type='Icon-Btn-Edit'/>{langData.base.appframe.system.changePermission}</Button>
          </div>
      )
    } else {
      return (<div></div>)
    }
  })
  _this.voList.setColumnWidth(['taskId'],'170px');
  _this.voList.setColumnWidth(['assignee'],'110px');
}

/**
 * langData.base.appframe.system.exceptionMessageUnifiedHandling
 * @param title
 * @param content
 */
const errorPrompt = (title, content) => {
  _this.$Modal.error({
    title,
    content
  })
}
const handleChange = (value) => {
  state.message = value
}
const commentModal = (record, flag) => {
  const cancel = (modal) => {
    _this.$Message.error(langData.base.appframe.system.youClickOnTheCancel)
    modal.close()
  }
  const confirm = (modal) => {
    if (flag === 'taskCommit') {
      TaskResolve.commitForManager({
        record,
        comment: state.message,
        refresh: _this.voList.refresh,
        closeLoading: _this.$closeLoading,
        openLoading: _this.$openLoading
      })
    }
    if (flag === 'taskForward') {
      forWardTask({
        record,
        comment: state.message,
        refresh: props.refresh,
        closeLoading: _this.$closeLoading,
        openLoading: _this.$openLoading
      })
    }
    if (flag === 'taskBackward') {
      backFront({record, comment: state.message})
    }
    if (flag === 'taskAbolish') {
      TaskResolve.abolish({
        record,
        comment: state.message,
        refresh: props.refresh,
        closeLoading: _this.$closeLoading,
        openLoading: _this.$openLoading
      })
    }
    modal.close()
  }

  const ref = _this.$openModal(
      <TextArea onChange={handleChange} value={state.message}/>
      , {
        title: <div><span
            style={{fontSize: '18px', color: '#000'}}>{langData.base.appframe.system.pleaseEnterTheOpinion}</span>
        </div>,
        footer: [
          <Button key='back' onClick={() => cancel(ref)}>{langData.base.appframe.system.cancel}</Button>,
          <Button key='submit' onClick={() => confirm(ref)} type='primary'>{langData.base.appframe.system.ok}</Button>
        ]
      })
}

const taskProcess = (record) => {
  record = {
    ...record,
    procDefId: props.param.procDefId,
    procInstId: props.param.procInstId,
    procId: props.param.procId
  }
  commentModal(record, 'taskCommit')
}

const taskForward = (record) => {
  record = {
    ...record,
    procDefId: props.param.procDefId,
    procInstId: props.param.procInstId,
    procId: props.param.procId
  }

  commentModal(record, 'taskForward')
}

const taskBackward = (record) => {
  record = {
    ...record,
    procDefId: props.param.procDefId,
    procInstId: props.param.procInstId,
    procId: props.param.procId
  }

  commentModal(record, 'taskBackward')
}

const taskAbolish = (record) => {
  record = {
    ...record,
    procDefId: props.param.procDefId,
    procInstId: props.param.procInstId,
    procId: props.param.procId
  }
  commentModal(record, 'taskAbolish')
}

const _selectRow = (rows) => {
  console.log('record:', rows)
  state.selectData = rows
}

const backFront = (param) => {
  const procInstId = param.record.procInstId
  const taskId = param.record.taskId
  const comment = param.comment
  if (!comment) {
    _this.$Modal.error({
      title: langData.base.appframe.system.theOperationFailure,
      content: langData.base.appframe.system.pleaseEnterTheOpinion
    })
    return
  }
  _this.$openLoading()
  _this.$openModal(<TaskSelect autoConfig={true} onSelectRow={_selectRow} procInstId={props.param.procInstId}
                               taskId={taskId}/>, {
    defaultButton: true,
    title: langData.base.appframe.system.pleaseSelectAReturnTaskNode,
    onOk: (modal, instance, obj) => {
      console.log(state.selectData.taskKey);
      const param = {
        taskId,
        dscTaskKey: state.selectData.taskKey,
        comment
      }
      doBackFront(param)
      obj.setLoading(false)
      modal.close()
    },
    onCancel: (modal) => {
      _this.$closeLoading()
    }
  })
  // param.common.openSubmitDialog({procInstId: procInstId}, (modal, data, type) => {
  //     if (type === 'ok') {
  //         let dscTask = data[0];
  //         if (!dscTask) {
  //             errorPrompt('选择退回节点出错', '请选择退回节点!');
  //             return;
  //         }
  //         modal.close();
  //         let dscTaskKey = dscTask.activityId;
  //
  //         doBackFront(taskId, dscTaskKey, comment, param);
  //     } else {
  //         closeLoading && closeLoading();
  //     }
  // }, "退回选择框");
}

const doBackFront = (params) => {

  const param ={
    taskId: params.taskId,
    dscTaskKey: params.dscTaskKey,
    comment: params.comment,
    userId:cache.getUser().id
  }
  rest.post('/workflow/task/backFront', param,undefined,'workflow')
      .then(() => {
    _this.$closeLoading()
    props.callBack && props.callBack()
    _this.$Modal.info({
      title: langData.base.appframe.system.taskToReturn,
      content: langData.base.appframe.system.returnedSuccessful
    })
    _this.$closeLoading()
    _this.voList.refresh()
  }).catch((error) => {
    _this.$Modal.error({
      title: langData.base.appframe.system.taskToReturnError,
      content: error.message
    })
    _this.$closeLoading()
  })
}

const forWardTask = (param) => {
  const procInstId = param.record.procInstId
  const taskId = param.record.taskId
  const comment = param.comment
  if (!comment) {
    _this.$Modal.error({
      title: langData.base.appframe.system.theOperationFailure,
      content: langData.base.appframe.system.pleaseEnterTheOpinion
    })
    return
  }
  _this.$openLoading()
  _this.$openModal(<TaskSelectForJump autoConfig={true} onSelectRow={_selectRow} procInstId={props.param.procInstId}
                                      rest={rest}/>, {
    defaultButton: true,
    title: langData.base.appframe.system.pleaseSelectATaskForwardJumpNode,
    onOk: (modal, instance, obj) => {
      const param = {
        taskId,
        dscTaskKey: state.selectData[0].key,
        comment
      }
      doForward(param)
      obj.setLoading(false)
      modal.close()
    },
    onCancel: (modal) => {
      _this.$closeLoading()
    }
  })
}

const doForward = (params) => {
  _this.$rest.post('/workflow/process/jumpYForward', {
    taskId: params.taskId,
    dscTaskKey: params.dscTaskKey,
    comment: params.comment
  }, {
    data: _this.$utils.param(params, true),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest'
    }
  }).then(() => {
    props.callBack && props.callBack()
    _this.$Modal.info({
      title: langData.base.appframe.system.taskAForwardJump,
      content: langData.base.appframe.system.jumpIsSuccessful
    })
    _this.$closeLoading()
    _this.voList.refresh()
  }).catch((error) => {
    _this.$Modal.error({
      title: langData.base.appframe.system.taskErrorForwardJump,
      content: error.message
    })
    _this.$closeLoading()
  })
}

const queryCandidate = (record) => {
  _this.$flexTabs.open(langData.base.appframe.system.theCandidateList, 'System/Workflow/Monitor/CandidateList', {
    procId: record.procId,
    taskId: record.taskId,
    common: props.param.common
  })
}

const render = () => {
  return (
      <div>
        <DataTable
            dataFormId='workflow-ProcInstTaskList'
            formReady={formReady}
            params={{procId: props.param.procId}}
            contextPath={"workflow"}
        />
        <DataTable
            dataFormId='workflow-WorkflowCommentList'
            params={{procId: props.param.procId}}
            style={{marginTop: '20px'}}
            contextPath={"workflow"}
        />
      </div>
  )
}
</script>
<style lang=''>

</style>
