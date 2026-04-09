<template>
    <component :is='render'></component>
</template>
  
  <script setup lang='jsx'>
  import WorkflowTaskProcessor from '../../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
  import * as TaskResolve from '../../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
  
  
  const props = defineProps(["param"])
  const _this = getCurrentInstance().proxy;

  
  const state = reactive({});
  onMounted(() => {
  })
  
  const ready = (processor) => {
    _this.processor = processor;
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
        const SupplierAccessApprove = processor.getSubRegionComponent('ProjModifyMainPage');
        SupplierAccessApprove.abolishAccessApply().then(res=>{
          TaskResolve.abolish(param);
        }).catch(e=>{
          _this.$Message.error(e.message||'作废失败');
        })
      }
    })
  }

  const commit = (processor, param) => {
    const ProjModifyMainPage = _this.processor.getSubRegionComponent("ProjModifyMainPage");
    const RiskInfoPage = _this.processor.getSubRegionComponent("RiskInfoMainPage");
    RiskInfoPage.checkRiskInfo(()=>{
       //保存项目授信与保存风险信息，由异步改为同步执行，先保存项目授信
      if (ProjModifyMainPage) {
        ProjModifyMainPage.beforeSubmit().then(() => {
          _this.$rest.get(`/credit/checkCopyIsCal/${param.projManageId}/${param.workflowTask.taskDefKey}`,undefined,undefined,'pre').then(res=>{
            if(res === 'Succ'){
              if (["ManageCreditModify1001","ManageCreditModify2001","ManageCreditModify3001"].contains(param.workflowTask.taskDefKey)){
                _this.$rest.get(`/weightedIncomeIndicators/getWeighted/${param.projManageId}/change`,{},undefined,"after").catch(error => {
                  // 处理异常
                  _this.$Message.error('更新收益指标加权信息发生错误:'+error.message)
                  console.log('更新收益指标加权信息发生错误:'+error);
                })
              }
              if (RiskInfoPage) {
                if (["ManageCreditModify1001", "ManageCreditModify1011", "ManageCreditModify1022", "ManageCreditModify2001", "ManageCreditModify2011", "ManageCreditModify2022", "ManageCreditModify3001", "ManageCreditModify3011", "ManageCreditModify3022"].contains(param.workflowTask.taskDefKey)) {
                    RiskInfoPage.tempSave(true).then(()=>{
                      RiskInfoPage.refresh();
                      invokeDetector(processor, param);
                    })
                }
                else{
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
     if (param.workflowTask.taskDefKey === 'ManageCreditModify1001'||param.workflowTask.taskDefKey ==='ManageCreditModify2001'||param.workflowTask.taskDefKey ==='ManageCreditModify3001') {
       detectorCode = 'ProjectModifyApply';// 首岗校验
     } else {
       detectorCode = 'ProjectModifyApprove';// 审批岗校验
     }
     const paramsObj = {
       params: {
         projManageId: param.projManageId,
         taskDefKey: param.workflowTask.taskDefKey,
         procId:param.procId
       },
       detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
       code: detectorCode,
     };
     let modal = processor.openDetector(paramsObj, () => {
       TaskResolve.commit(param);
       modal.close()
     });
   }

  const creditReviewDetector = (processor, param) => {
    let detectorCode = '';
    if (param.workflowTask.taskDefKey === 'ManageCreditModify1001'||param.workflowTask.taskDefKey ==='ManageCreditModify2001'||param.workflowTask.taskDefKey ==='ManageCreditModify3001') {
      detectorCode = 'ProjectModifyApply';// 首岗校验
    } else {
      detectorCode = 'ProjectModifyApprove';// 审批岗校验
    }
    const paramsObj = {
      params: {
        projManageId: param.projManageId,
        taskDefKey: param.workflowTask.taskDefKey,
        procId:param.procId,
        isPrecheck:true //是否预检，预检时展示所有探测项
      },
      detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
      code: detectorCode,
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

  const temporarilySave = (processor,param) =>{
  }

  const tempSave =async (processor, param) => {

    const ProjModifyMainPage = _this.processor.getSubRegionComponent("ProjModifyMainPage");
     //保存项目授信与保存风险信息，由异步改为同步执行，先保存项目授信
    if (ProjModifyMainPage) {
      ProjModifyMainPage.tempSave().then(()=>{
        const RiskInfoPage = _this.processor.getSubRegionComponent("RiskInfoMainPage");
        if (RiskInfoPage) {
          if (["ManageCreditModify1001", "ManageCreditModify1011", "ManageCreditModify1022", "ManageCreditModify2001", "ManageCreditModify2011", "ManageCreditModify2022", "ManageCreditModify3001", "ManageCreditModify3011", "ManageCreditModify3022"].contains(param.workflowTask.taskDefKey)) {
            RiskInfoPage.tempSave().then(()=>{
              RiskInfoPage.refresh();
            })
          }
        }
      })
    }
   
    const ProjectChangeContent = _this.processor.getSubRegionComponent("ProjectChangeContent");
    if(ProjectChangeContent){
    await ProjectChangeContent.refresh()
    }
  }


  const buttonClick = (btn,params) => {
    const processor = _this.processor;
    const ProjModifyProcessor = {
        tempSave,commit,creditReviewDetector
    }
    let comment = _this.processor.getComment()
    let param = props.param;
    param = {
      ...param,
      comment,
      flexTabs: _this.$flexTabs,
      openLoading: _this.$openLoading,
      closeLoading: _this.$closeLoading,
      common: _this.processor,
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
        // forceRenderTabs={['ProjModifyMainPage','RiskInfoMainPage','ModifyRecord','SRViewComments','ProjCreditDocList']}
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