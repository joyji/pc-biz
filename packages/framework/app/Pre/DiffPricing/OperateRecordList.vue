<template>
    <component :is='_renderOperateRecordList'></component>
  </template>
  
  <script lang="jsx" setup>
  
  import {Notify} from "@amix/components";
  import * as BaseResolve from "../../../appframe/Common/Base";
  import {getWorkFlowProcAndTask, getWorkFlowProcAndTaskForFinish} from "../../../appframe/Common/Base";
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['pricingId'])
  
  const state = reactive({
  })
  
  const formReady = (voList) => {
    _this.voList = voList

    _this.voList.setColumnTemplate('procId', (text, record, i) => {
      return <a onClick={() => openApplyDetail(record)}>{text}</a>;
    })
  }

  const openDetail = (record) =>{
    const id  = record.id;
    const approvalStatus =  record.approvalStatus ;
    let readOnly = true;
    if (approvalStatus === 'presubmit' || approvalStatus === 'backtrack'){
      readOnly = false;
    }

    _this.$flexTabs.open("差异化定价详情",'Pre/DiffPricing/DiffPricingApplyFlowInfo',{id:id,readOnly:readOnly});
  }
  const dataReady = (voList) => {
    _this.voList = voList
  };


  const openApplyDetail = (row) => {
    const approvalStatus =  row.approvalStatus ;
    let readOnly = true;
    if (approvalStatus === 'presubmit' || approvalStatus === 'backtrack'){
      readOnly = false;
    }
    _this.voList
        .invoke("getTaskIdAndType", { id: row.id })
        .then((data) => {
          if (data && data.taskId) {
            if (data.type==='1'){
              _this.$flexTabs.open(
                  "差异化定价详情",
                  "Pre/DiffPricing/DiffPricingApplyProcessor",
                  {
                    record: {
                      taskId: data.taskId,
                      type: data.type,
                    },
                    readOnly:readOnly
                  }
              );
            }else {
              _this.$flexTabs.open('差异化定价详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
                record:{taskId:data.taskId,type: data.type,},
                contextPath:'pre'
              });
            }
          }
        })
        .catch((error) => {
          _this.$Message.error(error.message);
        });
  }
  const _renderOperateRecordList = () => {
    return (
      <>
      <div style={{height:'12px',background:'rgb(244, 245, 249)'}}></div>
        <DataTable
           dataFormId="diffpricing-DiffOperationRecordList"
           formReady={formReady}
           dataReady={dataReady}
           params={{pricingId: props.pricingId}}
           contextPath={'pre'}
        />
      </>

    )
  }
  defineExpose({
    // 暴露方法供父组件调用
  })
  </script>
  <style lang='less'>
  </style>
  
  