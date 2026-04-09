<template>
  <component :is='_renderProdOperaHistory'></component>
</template>

<script lang="jsx" setup>

import WorkflowProcessorConfig from '../../../appframe/Common/Workflow/Processor.json'
let _this  = getCurrentInstance().proxy
const props = defineProps({
  id:String,
  productCode:String,
  param:String,
  preId:String
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  debugger
   // 超链接-版本号
   _this.voList.setColumnTemplate('versionNo', (text, record) => {
    return (<a onClick={() => openProdVersionNo(record['id'], record['workflowType'], record['versionNo'])}>{text}</a>);
  });
  // 超链接-关联流程号
  _this.voList.setColumnTemplate('rid', (text, record) => {
    return (<a onClick={() => openRelatedWKLFlow(record)}>{text}</a>);
  });
}

const dataReady = (voList) => {
};

const tableRefresh = () => {
  _this.voList.refresh()
}

// 金融产品历史版本详情
const openProdVersionNo = (id, workflowType, versionNo) => {
  // const record = _this.voList.getSelectedRow();
  debugger
  const openTitle = "金融产品详情-历史版本"+versionNo;
  let params={...props, id:id, workflowTypeOrigin:workflowType, preId:props.param.__id, readOnly : true};
  _this.testInst = _this.$flexTabs.open(openTitle, 'Prod/Config/ProductInfo', params);
}
const viewFlow = (record) =>{
  const procDefKey = record.procDefKey;
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{
        procDefKey:record.procDefKey,
        taskId:record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam,
        readOnly: true
    },
    preId: props.param.__id,
    contextPath:contextPath
  })
}
// 查看关联流程
const openRelatedWKLFlow = (record) => {

  const defKey = record.procDefKey
  const taskName = record.taskName
  const taskId = record.taskId
  const userId = _this.$cache.getUser().id

  const tabs = _this.$flexTabs.getTabs()
  const taskIdArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined).map(item => item.param.record.taskId)
  if (taskIdArr.contains(taskId)) {
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0]
    _this.$flexTabs.open(tabsObj)
    return
  }
  _this.$rest.get(`/workflow/query/workflowTask/${taskId}`,undefined,undefined,'workflow')
      .then((res) => {
        let data = {}
        if(res.code=='00000000'){
          data = res.data
        }
        if (data.finishTime) {
          // _this.$Message.info('该任务已处理,请刷新页面')
          viewFlow(record)
          return ''
        } else {
          if (data.assignee !== null && data.assignee !== userId) {
            // _this.$Message.info('该任务已被签收,请刷新页面')
            viewFlow(record)
            return ''
          }
          const params = {
            taskId,
            userId
          }
          if (data.assignee === null && data.owner === null) { // 防止征求意见 时 被征求人触发签收
            viewFlow(record)
            return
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

const _renderProdOperaHistory = () => {
  return (
      <DataTable
         dataFormId="product-ProdOperaHistory"
         formReady={formReady}
         dataReady={dataReady}
         params={{id:props.id, productCode:props.productCode}}
         contextPath={'Prod'}
      />
  )
}
</script>
<style lang='less'>
</style>

