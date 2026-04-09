<template>
    <component :is='render'></component>
</template>
<script lang='jsx' setup>
import { TextArea } from "@amix/components"

import WorkflowProcessorConfig from '../../Workflow/Processor.json';
import  { formatDate } from '@amix/tools/src/utils';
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
            </div>
        )
    }
}
const formReady = (dataTable) => {
    _this.voList = dataTable
//     dataTable.setColumnTemplate('curTaskName',(value, record, index) => {
//     if(!value){
//       return null;
//     }
//     let {truncatedStr,showTooltip} = truncateString(value, 24)
//     if (showTooltip) {
//       return <AutoTooltip title={value}>{truncatedStr}</AutoTooltip>
//     }
//     return value;
//   })
  _this.voList.setColumnWidth(['pfinishTime'],'150px');
  _this.voList.setColumnWidth(['summary'],'450px');

  const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'450px'};
  _this.voList.setColumnTemplate('summary', (text, record, i,e) => {       
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    // let {showTooltip} = truncateString(text)
    // if(showTooltip){
    return (
       <AutoTooltip title={text}><a style={style} onClick={() => {openWorkflowEditor(record) }}>{text}</a></AutoTooltip> 
      );
    // }
    // return (
    //     <a style={style} onClick={() => {openWorkflowEditor(record) }}>{text}</a>
    //   );
  });
    // dataTable.addButton([{
    //     name: langData.base.appframe.common.refresh,
    //     type: 'primary',
    //     onClick: refresh
    // }])
    // dataTable.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)

//   _this.voList.addButton([
//     {
//       name: '导出清单',
//       type: 'primary',
//       onClick: downloadTask
//     }
//   ]);
}

const refresh = () => {
    _this.voList.refresh().then(()=>{
        props.calcHeight();
    })
}

const downloadTask = () => {
  _this.voList.exportExcel(true, '已办清单'+formatDate( new Date(),'yyyyMMdd hhmmss')+'.xlsx');
}

const openProcInstSchedule = (record) => {
    const url = '/diagram-viewer/index.html?processInstanceId=' +
        record.procId + '&processDefinitionId=' + record.procDefId
    _this.$flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url)
}

const openWorkflowEditor = (record) => {
  let migrationFlag = record?.migrationFlag;
  if(migrationFlag === 'Y'){
    _this.$Modal.confirm({
      title: '提示信息',
      content: '该数据为迁移数据，请到eleasing系统查看明细',
      onOk: () => {
      },
      onCancel: () => {
      },
    })
  }else{
    const procDefKey = record.procDefKey;
    let processor = WorkflowProcessorConfig.find(item => item.key === procDefKey)?.['processor'];
    let contextPath = ''
    if (processor) {
      contextPath = processor.split('/')[0]
    }
    _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
      record:{
        procDefKey:record.procDefKey,
        taskId:record.taskId,
        procId:record.procId,
        readOnly: true
      },
      preId: props.param.__id,
      contextPath:contextPath,
      workType : 'approval',
      tooltip: record.procName + '：' + record.summary
    })
  }
}

const _change = (v) => {
    _this.comment = v
}

const doTaskRetrieve = (procInstId, descTaskDefKey, comment, taskId) => {
    _this.$openLoading()
    _this.$rest.post('/workflow/process/retrieve',
        { procInstId, descTaskDefKey, comment, taskId }).then((result) => {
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
    _this.$openModal(<TextArea onChange={_change} />, {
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
       <div style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
         <DataTable
            dataFormId='workflow-DoneTaskList'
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
<style lang=''>

  </style>