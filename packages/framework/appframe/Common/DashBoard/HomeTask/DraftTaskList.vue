<template>
    <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {Modal, TextArea} from "@amix/components"

import WorkflowProcessorConfig from '../../Workflow/Processor.json';
import * as rest from "@amix/components/src/components";
import {post} from '@/lib/rest'
import {cache} from '@amix/tools'
import {truncateString} from '@/utils/functions'

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    users: Array,
    param: Object,
    contextPath: String,
    height: Number,
    calcHeight:Function
})
const state = reactive({
    height: props.height
})

watch(
    () => props.height,
    (newHeight, oldHeight) => {
        if (newHeight !== oldHeight) {
            state.height = newHeight
        }
    }
)

_this.operationFunction = {
    code: 'opreate',
    cb: (text, record, i) => {
        return (
            <div>
                <Button
                    tableBtn
                    type="primary"
                    title="查看"
                    onClick={() => openWorkflowEditor(record)}
                    icon={"Icon-Table-Details-Nomal"}
                />
            </div>
        )
    }
}
const formReady = (dataTable) => {
    _this.voList = dataTable
    dataTable.setColumnTemplate('curTaskName',(value, record, index) => {
    if(!value){
      return null;
    }
    let {truncatedStr,showTooltip} = truncateString(value, 24)
    if (showTooltip) {
      return <Tooltip title={value}>{truncatedStr}</Tooltip>
    }
    return value;
  })
    dataTable.setColumnTemplate('summary', (value, record, index) => {
      if(!value){
      return null;
    }
    return (<a onClick={() => openWorkflowEditor(record)}>{value}</a>)
  })
    // dataTable.addButton([{
    //     name: langData.base.appframe.common.refresh,
    //     type: 'primary',
    //     onClick: refresh
    // }])
  // _this.voList.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)

}

const openWorkflowEditor = (record) => {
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
                  title: '流程认领确认',
                  content: `确定认领此流程吗？认领后此节点其他人将无法操作！`,
                  onOk: () => {
                    _this.$rest.post("/workflow/task/pageClaimTask", params,undefined, 'workflow').then(() => {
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
                          preId: 'Home',
                          workType : 'approval',
                          tooltip: record.procName + '：' + summary
                        });
                      } else {
                        _this.$flexTabs.open(summary, 'Common/Workflow/TaskProcess', {
                          record: { ...record, taskId: taskId },
                          preId: 'Home',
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
                    preId: 'Home',
                    workType : 'approval',
                    tooltip: record.procName + '：' + summary
                  });
                } else {
                  _this.$flexTabs.open(summary, 'Common/Workflow/TaskProcess', {
                    record: { ...record, taskId: taskId },
                    preId: 'Home',
                    workType : 'approval',
                    tooltip: record.procName + '：' + summary
                  });
                }

              }
            }
          });
};

const refresh = () => {
  _this.voList.refresh().then(()=>{
    props.calcHeight();
  })
}

const render = () => {
    return (
        <div class="pnlDraftTaskList" style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
        <DataTable
            dataFormId='workflow-DraftTaskList'
            formReady={formReady}
            contextPath={"workflow"}
            closeSelection={true}
            params={{ users: props.users }}
            pageSize={20}
            minusY={20}
            autoScroll={true}
        />
        </div>
    )
}

defineExpose({
  refresh
})
</script>
<style lang='less'>
.pnlDraftTaskList{
    /**增加上下padding,保持与其他Tab的高度一致,解决切换tab时高级搜索跳动问题 */
    // .ro-data-table-buttons-common{
    //     padding-top:20px !important;
    //     padding-bottom: 8px !important;
    // }
}
  </style>