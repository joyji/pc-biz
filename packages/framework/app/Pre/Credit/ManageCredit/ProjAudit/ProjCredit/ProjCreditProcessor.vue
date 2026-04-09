<template>
    <component :is='render'></component>
</template>
  
  <script setup lang='jsx'>
  import WorkflowTaskProcessor from '../../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
  import * as TaskResolve from '../../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
  

  const props = defineProps(["param"])
  const _this = getCurrentInstance().proxy;
  let insThis = {}
  // const pageParam = JSON.parse(props.param.record.pageParam)


  const state = reactive({});
  onMounted(() => {
  })
  
  const ready = (processor) => {
    insThis.processor = processor;
  }
  
  const saveBasic = (processor, param) => {
    const TracPoint = processor.getSubRegionComponent('TracPoint');
    const TracReport = processor.getSubRegionComponent('TracReport');
    const ReleIdenty = processor.getSubRegionComponent('ReleIdenty');
    const jsonData = JSON.parse(param.record.pageParam);
    const reminderData = {
      ...TracPoint.getData(),
      ...TracReport.getData(),
      ...ReleIdenty.getData(),
      customerId: jsonData.custId,
      taskId: jsonData.taskId
  
      /* _this.$rest.post('/aset/ReleDetailsInfoController/save', reminderData)
           .then(() =>{
               _this.$Notify.info("保存成功!");
           }).catch((e)=>{
           _this.$Notify.error(e.message);
       }); */
    };
    TracPoint.validateData(error => {
      if (error) {
        _this.$Notify.error(langData.base.appframe.common.saveFailed);
      } else {
        TracReport.validateData(error => {
          if (error) {
            _this.$Notify.error(langData.base.appframe.common.saveFailed);
          } else {
            ReleIdenty.validateData(error => {
              if (error) {
                _this.$Notify.error(langData.base.appframe.common.saveFailed);
              } else {
                _this.$rest.post('/aset/ReleDetailsInfoController/save', reminderData).then(() => {
                  _this.$Notify.success(langData.base.appframe.common.saveSuccess);
                }).catch(e => {
                  _this.$Notify.error(e.message);
                });
              }
            });
          }
        });
      }
    });
  }
  
  

  const abolish = (processor,param) => {
    _this.$Modal.confirm({
      title: '确认操作',
      content: '请确认是否继续作废操作？',
      onOk: () => {
        const SupplierAccessApprove = processor.getSubRegionComponent('ProjCreditMainPage');
        SupplierAccessApprove.abolishAccessApply().then(res=>{
          TaskResolve.abolish(param);
        }).catch(e=>{
          _this.$Message.error(e.message||'作废失败');
        })
      }
    })
  }


  const commit = (processor, param) => {
    const ProjCreditMainPage = insThis.processor.getSubRegionComponent("ProjCreditMainPage");
    const RiskInfoPage = insThis.processor.getSubRegionComponent("RiskInfoMainPage");
    RiskInfoPage.checkRiskInfo(async()=>{

      //保存项目授信与保存风险信息，由异步改为同步执行，先保存项目授信
      if (ProjCreditMainPage) {
        ProjCreditMainPage.beforeSubmit().then(() => {
          _this.$rest.get(`/credit/checkIsCal/${param.projManageId}/${param.workflowTask.taskDefKey}`,undefined,undefined,'pre').then(res=>{
            if(res === 'Succ'){
              if (["manageCreditFlow1001","manageCreditFlow2001","manageCreditFlow3001"].contains(param.workflowTask.taskDefKey)){
                _this.$rest.get(`/weightedIncomeIndicators/getWeighted/${param.projManageId}/apply`,{},undefined,"after").catch(error => {
                  // 处理异常
                  _this.$Message.error('更新收益指标加权信息发生错误:'+error.message)
                  console.log('更新收益指标加权信息发生错误:'+error);
                })
              }
              if (RiskInfoPage) {
                if (["manageCreditFlow1001", "manageCreditFlow1011", "manageCreditFlow1022", "manageCreditFlow2001", "manageCreditFlow2011", "manageCreditFlow2022","manageCreditFlow3001", "manageCreditFlow3011", "manageCreditFlow3022"].contains(param.workflowTask.taskDefKey)) {
                  RiskInfoPage.tempSave(true).then(()=>{
                    RiskInfoPage.refresh();
                    invokeDetector(processor, param);
                  })               
                }else{
                  invokeDetector(processor, param);
                }
              }
            }else{
              _this.$Message.error(res);
            }
          })
        }).catch(e => {
          if(e&&typeof e==='object'&&e.message==="必输项未填写，请检查！"){
          _this.$Message.error('项目申请信息存在必输项未输入！')
        }else{
        _this.$Message.error(e.message||e)
        }
        });
      }
    })
  }

   const invokeDetector = (processor, param) => {
     let detectorCode = '';
     if (param.workflowTask.taskDefKey === "manageCreditFlow1001"||param.workflowTask.taskDefKey === "manageCreditFlow2001"||param.workflowTask.taskDefKey === "manageCreditFlow3001") {
       detectorCode = 'ProjectManagerApply';// 首岗校验
     } else {
       detectorCode = 'ProjectManagerApprove';// 审批岗校验
     }
     const paramsObj = {
       params: {
         projManageId: param.projManageId,
         taskDefKey: param.workflowTask.taskDefKey,
         procId:param.procId
       },
       code: detectorCode,
       detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
     };
     let modal = processor.openDetector(paramsObj, () => {
       TaskResolve.commit(param);
       modal.close()
     });
   }

  const creditReviewDetector = (processor, param) => {
    let detectorCode = '';
    if (param.workflowTask.taskDefKey === "manageCreditFlow1001" || param.workflowTask.taskDefKey === "manageCreditFlow2001"|| param.workflowTask.taskDefKey === "manageCreditFlow3001") {
      detectorCode = 'ProjectManagerApply';// 首岗校验
    } else {
      detectorCode = 'ProjectManagerApprove';// 审批岗校验
    }
    const paramsObj = {
      params: {
        projManageId: param.projManageId,
        taskDefKey: param.workflowTask.taskDefKey,
        procId: param.procId,
        isPrecheck:true//是否预检，预检时，展示所有的探测项
      },
      code: detectorCode,
      detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
    };
    let modal = processor.openDetector(paramsObj, () => {
      modal.close()
    });
  }

  const detcFilter = (detcList,taskDefKey) => {
    // 信审审查、信审经办岗需要执行 三方数据检查 风险探测项
    const taskDefKeys = [
      'manageCreditFlow1007', 'manageCreditFlow1011', 'manageCreditFlow1022',
      'manageCreditFlow2007', 'manageCreditFlow2011','manageCreditFlow2022',
      'manageCreditFlow3011', 'manageCreditFlow3022','ManageCreditModify1007',
      'ManageCreditModify1011', 'ManageCreditModify1022',
      'ManageCreditModify2007', 'ManageCreditModify2011', 'ManageCreditModify2022',
      'ManageCreditModify3011','ManageCreditModify3022'
    ];
    if(!taskDefKeys.includes(taskDefKey)) {
      detcList = detcList.filter(item => item.itemCode !== 'manageCreditFlow1007');
    }
    return detcList;
  }

  const docommit = (processor, param) => {
    const TracPoint = processor.getSubRegionComponent('TracPoint');
    const TracReport = processor.getSubRegionComponent('TracReport');
    const ReleIdenty = processor.getSubRegionComponent('ReleIdenty');
    const jsonData = JSON.parse(param.record.pageParam);
    const reminderData = {
      ...TracPoint.getData(),
      ...TracReport.getData(),
      ...ReleIdenty.getData(),
      customerId: jsonData.custId,
      taskId: jsonData.taskId
    };
    TracPoint.validateData(error => {
      if (error) {
        _this.$Notify.error(langData.base.appframe.common.saveFailed);
      } else {
        TracReport.validateData(error => {
          if (error) {
            _this.$Notify.error(langData.base.appframe.common.saveFailed);
          } else {
            ReleIdenty.validateData(error => {
              if (error) {
                _this.$Notify.error(langData.base.appframe.common.saveFailed);
              } else {
                _this.$rest.post('/aset/ReleDetailsInfoController/save', reminderData).then(() => {
                  _this.$Notify.success(langData.base.appframe.common.saveSuccess);
                  TaskResolve.commit(param);
                }).catch(e => {
                  _this.$Notify.error(e.message);
                });
              }
            });
          }
        });
      }
    });
  }

  const temporarilySave = (processor,param) =>{
  }

  const tempSave = async(processor, param) => {
    const ProjCreditMainPage = insThis.processor.getSubRegionComponent("ProjCreditMainPage");
    const RiskInfoPage = insThis.processor.getSubRegionComponent("RiskInfoMainPage");
    //保存项目授信与保存风险信息，由异步改为同步执行，先保存项目授信
    if (ProjCreditMainPage) {
     ProjCreditMainPage.tempSave().then(()=>{
      if (RiskInfoPage) {
        if (["manageCreditFlow1001", "manageCreditFlow1011", "manageCreditFlow1022", "manageCreditFlow2001", "manageCreditFlow2011", "manageCreditFlow2022", "manageCreditFlow3001", "manageCreditFlow3011", "manageCreditFlow3022"].contains(param.workflowTask.taskDefKey)) {
            RiskInfoPage.tempSave().then(res=>{
              RiskInfoPage.refresh();
            })
        }
      }
     })
    }
    
  }


  const buttonClick = (btn,params) => {
    const processor = insThis.processor;
    const ProjCreditProcessor = {
        tempSave,commit,creditReviewDetector
    }
    let comment = insThis.processor.getComment()
    let param = props.param;
    param = {
      ...param,
      comment,
      flexTabs: _this.$flexTabs,
      openLoading: _this.$openLoading,
      closeLoading: _this.$closeLoading,
      common: insThis.processor,
      callBack: () => {
        _this.$flexTabs.close(param.__id);
        param.preId && _this.$refresh(props.param.preId);
      },
      ...params
    };
    btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
  }
  
  const render = () => {
    return <WorkflowTaskProcessor
        buttonClick={buttonClick}

        ready={ready}
        param={props.param}
    />;
  }
  defineExpose({
    tempSave,commit
  })
  </script>
  <style lang='less'>
  
  </style>