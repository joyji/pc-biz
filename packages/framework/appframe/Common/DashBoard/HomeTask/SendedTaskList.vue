<template>
    <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {Modal, TextArea} from "@amix/components"

import WorkflowProcessorConfig from '../../Workflow/Processor.json';
import * as rest from "@amix/components/src/components";
import {post} from '@/lib/rest'
import {cache} from '@amix/tools'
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
  //   dataTable.setColumnTemplate('curTaskName',(value, record, index) => {
  //   if(!value){
  //     return null;
  //   }
  //   let {truncatedStr,showTooltip} = truncateString(value, 24)
  //   if (showTooltip) {
  //     return <Tooltip title={value}>{truncatedStr}</Tooltip>
  //   }
  //   return value;
  // })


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

  // _this.voList.addButton([
  //   {
  //     name: '导出清单',
  //     type: 'primary',
  //     onClick: downloadTask
  //   }
  // ]);
    // dataTable.addButton([{
    //     name: langData.base.appframe.common.refresh,
    //     type: 'primary',
    //     onClick: refresh
    // }])
  // _this.voList.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)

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
    record: {
      procDefKey: record.procDefKey,
      taskId: record.taskId
    },
    preId: props.param.__id,
    contextPath: contextPath,
    tooltip: record.procName + '：' + record.summary
  })
}
}

const downloadTask = () => {
  _this.voList.exportExcel(true, '已发清单'+formatDate( new Date(),'yyyyMMdd hhmmss')+'.xlsx');
}

const render = () => {
    return (
      <div style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
         <DataTable
            dataFormId='workflow-SendedTaskList'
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

const refresh = () => {
  _this.voList.refresh().then(()=>{
      props.calcHeight();
  })
}

defineExpose({
  refresh
})
</script>
<style lang=''>

  </style>