<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import WorkflowProcessorConfig from '../../Workflow/Processor.json'

import { cache } from '@amix/tools'
import {truncateString} from '@/utils/functions'
import { Tooltip } from 'ant-design-vue';

import {AutoTooltip} from '@amix/components'

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  setActiveTab: Function,
  param: Object,
  contextPath: {
    type: String,
    default: 'config'
  },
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

const refresh = () => {
  _this.voList.refresh().then(()=>{
    props.calcHeight && props.calcHeight();
  })
}

_this.finishTime = null

const handleClick = () => {
  props.setActiveTab && props.setActiveTab('done')
}

const formReady = (dataTable) => {
  _this.voList = dataTable
  _this.voList.setColumnTemplate('arrivalTime',(text,record)=>{

    return <Tooltip title={record.stayTime}>{text}</Tooltip>
  })
}

const dataReady = (dataTable) => {
  _this.voList = dataTable;
  _this.voList.setColumnWidth(['summary'],'450px');

  const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'450px'};
  _this.voList.setColumnTemplate('summary', (text, record, i,e) => {       
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    let {showTooltip} = truncateString(text)
    // if(showTooltip){
      return (
       <AutoTooltip title={text}><a style={style} onClick={() => {openTodoEditor(record) }}>{text}</a></AutoTooltip> 
      );
    // }
    // return (
    //     <a style={style} onClick={() => {openTodoEditor(record) }}>{text}</a>
    //   );
  });
}

const openTodoEditor = (record) => {
  const taskId = record.taskId;
  const userId = cache.getUser().id;
  //发起合同出具待办
  if(record.objectType==="ContractIssuanceTODO"){
    let data = JSON.parse(record.pageParam)
    _this.$rest.get(`/credit/getTBmlpProjManage/${data.projNo}`,undefined,undefined,'pre').then(res=>{
      console.log(res);
      if(res.code==='00000000'){
        _this.$flexTabs.open(record.summary,'Mid/Contract/Issue',{
          record:{...res.data,...data},
          refreshId : Math.uuid(),
          tooltip: record.procName + '：' + record.summary
        })
      }
    })
    return 
  }
  const tabs = _this.$flexTabs.getTabs();
  const taskArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined);
  const defKey = record.procDefKey;

  if (taskArr.map(item => item.param.record.taskId).contains(taskId)) {
    let processorUrl = '';
    WorkflowProcessorConfig.forEach(element => {
      if (element.key && defKey === element.key) {
        processorUrl = element.processor;
      }
    });
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0];
    if(tabsObj.url==processorUrl){
      _this.$flexTabs.open(tabsObj);
    return
    }

  }
      const summary = record.summary;
        // 如果待办类型是流程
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
              if (data.assignee !== null && data.assignee !== userId &&data.authFrom&&!data.authFrom.contains(data.assignee)) {
                if(data.workflowSolicits==undefined || data.workflowSolicits==null){
                  _this.$Message.info('该任务已被签收,请刷新页面');
                  return '';
                }else {
                  let solicit =false;
                  for(let i=0;i<data.workflowSolicits.length;i++){
                    if(data.workflowSolicits[i].askFor==userId){
                      solicit=true;
                      break;
                    }
                  }
                  if(!solicit){
                    _this.$Message.info('该任务已被签收,请刷新页面');
                    return '';
                  }
                }
              }
              const params = {
                taskId: taskId,
                userId
              };

              if (data.assignee == null && data.owner == null && data.workflowCandidates != null && defKey !== "CaseCollProcess") {// 防止征求意见 时 被征求人触发签收
                if (data.workflowCandidates.length > 1) {
                  _this.$Modal.confirm({
                    title: '流程认领确认',
                    content: `确定认领此流程吗？认领后此节点其他人将无法操作！`,
                    onOk: () => {
                      _this.$rest.post("/workflow/task/pageClaimTask", params, undefined, 'workflow').then(() => {
                        openDetail(defKey, summary, record, taskId);
                      }).catch(() => {
                            _this.$Message.error('签收失败');
                      });
                    }
                  });
                } else {
                  _this.$rest.post("/workflow/task/pageClaimTask", params, undefined, 'workflow').then(() => {
                    openDetail(defKey, summary, record, taskId);
                  }).catch(() => {
                    _this.$Message.error('签收失败');
                  });
                }
              } else {
                openDetail(defKey, summary, record, taskId);
              }
            }
          });
};

const openDetail = (defKey,summary,record,taskId) => {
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



const render = () => {
  return (
    <DataTable
      dataFormId="workflow-PendingTaskList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath={'workflow'}
      pageSize={20}
      minusY={20}
      autoScroll={true}
    />
  )
}
defineExpose({
  getList:()=>_this.voList,
  refresh
})
</script>
<style lang='less'>

</style>
