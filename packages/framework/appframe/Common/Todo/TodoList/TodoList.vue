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
import WorkflowProcessorConfig from '../../Workflow/Processor.json'

import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  setActiveTab: Function,
  param: Object,
  contextPath:String
})
_this.finishTime = null
const handleClick = () => {
  props.setActiveTab && props.setActiveTab('done')
}

const formReady = (dataTable) => {
  _this.voList = dataTable
  // dataTable.addButton([{
  //   name: langData.base.appframe.common.refresh,
  //   type: 'primary',
  //   onClick: () => dataTable.refresh()
  // }])
  // dataTable.setColumnTemplate('operate', (text, record, i) => {
  //   return (
  //       <Button
  //           tableBtn
  //           title={langData.base.appframe.common.dealWith}
  //           type='primary'
  //           icon={'Icon-Table-Handle2-Nomal'}
  //           onClick={() => openTodoEditor(record)}
  //       />
  //   )
  // })
}

const dataReady = (dlist) => {
  dlist.setColumnTemplate('summary', (value, record, index) => {
    return (
        <a style={{cursor:'pointer'}} onClick={() => openTodoEditor(record)}>{value}</a>
    )
  })
}

const openTodoEditor = (record) => {
  const taskId = record.taskId;
  const userId = cache.getUser().id;

  const tabs = _this.$flexTabs.getTabs();
  const taskIdArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined).map(item => item.param.record.taskId);
  if (taskIdArr.contains(taskId)) {
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0];
    _this.$flexTabs.open(tabsObj);
    return
  }
      const summary = record.summary;
        // 如果待办类型是流程
        const defKey = record.procDefKey;
        _this.$rest.get(`/workflow/query/workflowTask/${taskId}`, {}, {}, 'workflow')
          .then((res) => {
            let data = {}
                if(res.code==='00000000'){
                  data = res.data
                }else{
                  return ;
                }
            if (data.finishTime) {
              _this.$Message.info('该任务已处理,请刷新页面');
              return '';
            } else {
              // if (data.assignee !== null && data.assignee !== userId && data.workflowSolicits===null) {
              if (data.assignee !== null && data.assignee !== userId && defKey !== "CaseCollProcess") {
                _this.$Message.info('该任务已被签收,请刷新页面');
                return '';
              }
              const params = {
                taskId: taskId,
                userId
              };

              if (data.assignee == null && data.owner == null && defKey !== "CaseCollProcess") {// 防止征求意见 时 被征求人触发签收
                _this.$Modal.confirm({
                  title: '签收确认',
                  content: `您确定签收？签收后其他人將无法操作！`,
                  onOk: () => {
                    _this.$rest.post("/workflow/task/pageClaimTask",params, undefined, 'workflow').then(() => {
                      /**
                       * 请勿在此写if else
                       * 自定义流程处理器请到app/Common/Workflow/Processor.json中配置
                       */
                      let processorUrl = '';
                      WorkflowProcessorConfig.forEach(element => {
                        if (element.key && defKey === element.key) {
                          processorUrl = element.processor;
                        }
                      });
                      if (processorUrl !== '') {
                        _this.$flexTabs.open(summary, processorUrl, {
                          _tabLeaveConfirm: true,
                          record: record,
                          preId: _this.$param().__id,
                          workType : 'approval',
                          tooltip: record.procName + '：' + summary
                        });
                      } else {
                        _this.$flexTabs.open(summary, 'Common/Workflow/TaskProcess', {
                          record: { ...record, taskId: taskId },
                          preId: _this.$param().__id,
                          workType : 'approval',
                          tooltip: record.procName + '：' + summary
                        });
                      }
                    })
                      .catch(() => {
                        _this.$Message.error('签收失败');
                      });
                  }
                });
              } else {
                /**
                 * 请勿在此写if else
                 * 自定义流程处理器请到app/Common/Workflow/Processor.json中配置
                 */
                let processorUrl = '';
                WorkflowProcessorConfig.forEach(element => {
                  if (element.key && defKey === element.key) {
                    processorUrl = element.processor;
                  }
                });
                if (processorUrl !== '') {
                  _this.$flexTabs.open(summary, processorUrl, {
                    _tabLeaveConfirm: true,
                    record: record,
                    preId: _this.$param().__id,
                    workType : 'approval',
                    tooltip: record.procName + '：' + summary
                  });
                } else {
                  _this.$flexTabs.open(summary, 'Common/Workflow/TaskProcess', {
                    record: { ...record, taskId: taskId },
                    preId: _this.$param().__id,
                    workType : 'approval',
                    tooltip: record.procName + '：' + summary
                  });
                }

              }
            }
          });
};
const render = () => {
  return (
      <DataTable
          dataFormId="workflow-PendingTaskList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'workflow'}

      />
  )
}
</script>
<style lang=''>

</style>
