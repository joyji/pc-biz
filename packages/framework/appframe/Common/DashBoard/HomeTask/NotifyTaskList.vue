<template>
    <component :is='render'></component>
</template>
<script lang='jsx' setup>
import WorkflowProcessorConfig from '../../Workflow/Processor.json';
import {formatDate} from '@amix/tools/src/utils';
import {truncateString} from '@/utils/functions'
import {post} from '@/lib/rest'
import {Modal} from "@amix/components";
import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    users: Array,
    param: Object,
    contextPath: String,
    height: Number,
    setNotifyTotal:Function,
    calcHeight: Function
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
  _this.voList = dataTable;
  _this.voList.addButton([
    {
      name: '批量已阅',
      type: 'primary',
      onClick: batchRead
    },
  ]);
  //   dataTable.setColumnTemplate('summary', (value, record, index) => {
  //   return (
  //       <a onClick={() => openWorkflowEditor(record)}>{value}</a>
  //   )
  // })
    // dataTable.addButton([{
    //     name: langData.base.appframe.common.refresh,
    //     type: 'primary',
    //     onClick: refresh
    // }])
  // _this.voList.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)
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

  _this.voList.setColumnWidth(['taskName'],'120px');
  _this.voList.setColumnWidth(['sponsor'],'60px');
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
}
const batchRead = async () => {
  const allSelctedRows = _this.voList.getAllSelectedRows();

  if (!allSelctedRows || allSelctedRows.length === 0) {
    _this.$Message.warn("至少选择一条数据");
    return ;
  }

  const userId = cache.getUser().id;
  const selectedTaskIds = allSelctedRows.map(row => row.taskId);
  try {
    _this.$openLoading();
    await post(`/workflow/task/batchViewSolicit`, {userId, selectedTaskIds}, undefined, 'workflow');
    _this.voList.refresh();
    Modal.success({
      title: "批量传阅查看",
      content: "批量传阅查看完成",
      okText: langData.base.appframe.common.ok,
    });
    _this.$closeLoading();
  } catch(error) {
    Modal.error({
      title: '批量传阅查看',
      content: '批量传阅查看失败'
    });
    _this.$closeLoading();
  }
}
const dataReady = (voList) =>{
  props.setNotifyTotal&&props.setNotifyTotal(_this.voList.getPagination().totalCount)
}

const downloadTask = () => {
  _this.voList.exportExcel(true, '传阅清单'+formatDate( new Date(),'yyyyMMdd hhmmss')+'.xlsx');
}

const openWorkflowEditor = (record) => {
  // post(`/workflow/task/viewSolicitById/${record.solicitId}`, undefined, undefined, 'workflow').then(() => {
    const procDefKey = record.procDefKey;
    let processor = WorkflowProcessorConfig.find(item => item.key === procDefKey)?.['processor'];
    let contextPath = ''
    if (processor) {
      contextPath = processor.split('/')[0]
    }
    _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskProcess/SolicitTaskInfo', {
      record: {
        procDefKey: record.procDefKey,
        taskId: record.taskId
      },
      preId: props.param.__id,
      contextPath: contextPath,
      workType : 'approval',
      tooltip: record.procName + '：' + record.summary
    })
  // }).catch((error) => {
  //
  // })
}

const refresh = () => {
  _this.voList.refresh().then(()=>{
      props.calcHeight();
  })
}

const render = () => {
    return (
        <div style={{ height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
          <DataTable
            dataFormId='workflow-SolicitTaskList'
            formReady={formReady}
            dataReady={dataReady}
            contextPath={"workflow"}
            selectionType={"multiple"}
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