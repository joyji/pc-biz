<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import * as rest from "@amix/components/src/components";

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
// const pageParam = JSON.parse(props.param.record.pageParam)
const ready = (processor) => {
  _this.processor = processor;
  console.log(props)
  debugger
}


//重写作废按钮
const abolishHandler=(processor,param)=>{
  const taskId=param.record.taskId
  _this.$rest.get(`/workflow/task/consultStatus?taskId=${taskId}`,undefined,undefined,'workflow').then((res)=>{
    if (res.data){
      _this.$Message.info("征求他人意见中,不可作废!")
    }else {
      _this.$rest.post('/brand/queryFlowStatus',{
        procId:param.recordId
      }).then((res)=>{
        //待提交
        if (res.data==='presubmit'||res.data==='returned'){
          _this.$Modal.confirm({
            title: '确认作废',
            content: '确认作废变更流程?作废后将恢复原来信息',
            onOk: () => {
              TaskResolve.abolish(param)
            },
            onCancel: () => {
            }
          })
        } else if (res.data===''){
          //已退回
          _this.$Modal.confirm({
            title: '确认作废',
            content: '确认作废变更流程?作废后将恢复原来信息',
            onOk: () => {
              TaskResolve.abolish(param)
            },
            onCancel: () => {
            }
          })
        }
      })

    }
  })
  }

// 供应商申请页面保存
const applyTemporarilySave = (processor,param) =>{
  const BrandRatingApply = processor.getSubRegionComponent('BrandRatingApply');
  BrandRatingApply.temporarilySave()
}

// 供应商审批页面保存
const approveTemporarilySave = (processor,param) =>{
  const SupplierAccessApprove = processor.getSubRegionComponent('SupplierAccessApprove');
  SupplierAccessApprove.temporarilySave()
}
//保存
const applySave=(processor,param)=>{
  const brandChangeInfo = processor.getSubRegionComponent('BrandChangeInfo');
  const result = brandChangeInfo.getBatchData();
  _this.$rest.post('/brand/checkBrand',{
    brandName:result.baseData.brandName,
    brandCode:result.baseData.brandCode
  }) .then((res)=>{
    if (res.data===true){
      _this.$rest.post('/brand/saveBrandChangeData',{
        descriptionData:result.desData,
        baseBrandInfoData:result.baseData,
        brandListData:result.pgData,
        recordId:result.recordId,
        type:'save'
      }).then((res)=>{
        _this.$Message.success("保存成功");
      }).catch(e=> {
        _this.$Message.error(e.message)
      });
    }else {
      _this.$Message.info("品牌名称已存在,不可创建")
    }
  })
}
//准入申请提交
const submit = (processor,param) =>{
  console.log("--------提交-------")
  const brandChangeInfo = _this.processor.getSubRegionComponent("BrandChangeInfo");
  const result = brandChangeInfo.getBatchData();
  if (param.workflowTask.taskDefKey==='BrandRatingChangeFlow_01'){
    brandChangeInfo.validate(e=>{
      _this.$rest.post('/brand/checkBrand',{
        brandName:result.baseData.brandName,
        brandId:result.beforeData.brandId
      }).then((res)=>{
        if (res.data===true){
          _this.$rest.post('/brand/saveBrandChangeData',{
            descriptionData:result.desData,
            baseBrandInfoData:result.baseData,
            brandListData:result.pgData,
            recordId:result.recordId,
            type:'submit'
          }).then((res)=>{
            _this.$Message.success("保存成功");
            TaskResolve.commit(param);
          }).catch(e=> {
            _this.$Message.error(e.message)
            return
          });
        }else {
          _this.$Message.info("品牌名称已存在,不可创建")
          return
        }
      }).catch((e)=>{
        _this.$Message.info("品牌名称已存在,不可创建")
        return
      })
    })
  }else {
    TaskResolve.commit(param);
  }
}

const remove =()=>{
  //移除黑名单
}

//风险探测方法
const detcFilter =(detcList,taskDefkey)=>{
  return detcList
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const BrandRatingChangeProcessor = {
    submit,
    applySave,
    abolishHandler
    // creditExaminerSubmit,
    // otherSubmit
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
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
})
</script>
<style lang='less'>

</style>
