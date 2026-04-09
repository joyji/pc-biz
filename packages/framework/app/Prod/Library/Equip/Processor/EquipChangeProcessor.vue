<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Message} from "@amix/components";
const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const ready = (processor) => {
  _this.processor = processor;
  console.log(props)
}
const tempSave = (processor, param) => {
  const equipChange = processor.getSubRegionComponent('EquipChange');
  const result = equipChange.getAllData()
  _this.$rest.post('/equip/tempSave', {
    ...result
  }).then((res) => {
    if (res.code === '00000000') {
      _this.$Message.success("保存成功");
    } else {
      _this.$Message.error("保存失败");
    }
    // eslint-disable-next-line n/handle-callback-err
  }).catch((err) => {
    Message.error("保存失败");
    resolve(false)
  })

}

const applySave = (processor, param) => {
  const brandChangeInfo = processor.getSubRegionComponent('BrandChangeInfo');
  brandChangeInfo.saveData()
}

const submit = (processor, param) => {
  const equipChange = _this.processor.getSubRegionComponent('EquipChange');
  const result = equipChange.getAllData()
  if (param.workflowTask.taskDefKey==='BrandEquipChangeFlow_001' || param.workflowTask.taskDefKey==='BrandEquipChangeFlow_006'){
    equipChange.validate(err=>{
      _this.$rest.post('/equip/checkEquipChangeData',{
        ...result
      }).then((res)=>{
        if (res.code === '00000000') {
          _this.$rest.post('/equip/tempSave', {
            ...result
          }).then((res) => {
            if (res.code === '00000000') {
              _this.$Message.success("保存成功");
              TaskResolve.commit(param)
            } else {
              _this.$Message.error("保存失败");
            }
            // eslint-disable-next-line n/handle-callback-err
          }).catch((err) => {
            Message.error("保存失败");
            resolve(false)
          })
        } else {
          _this.$Message.error("保存失败");
        }
      }).catch((e) => {
        Message.error(e.message);
      })
    })
  }else {
    TaskResolve.commit(param)
  }
}


//重写作废按钮
const abolishHandler=(processor,param)=>{
  const taskId=param.record.taskId
  _this.$rest.get(`/workflow/task/consultStatus?taskId=${taskId}`,undefined,undefined,'workflow').then((res)=>{
    if (res.data){
      _this.$Message.info("征求他人意见中,不可作废!")
    }else {
      _this.$rest.post('/equip/queryFlowStatus',{
        procId:param.recordId
      }).then((res)=>{
        //待提交
        if (res.data==='presubmit'){
          _this.$Modal.confirm({
            title: '确认作废',
            content: '确认作废变更流程?作废后将恢复原来信息',
            onOk: () => {
              TaskResolve.abolish(param)
            },
            onCancel: () => {
            }
          })
        } else if (res.data==='returned'){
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

//风险探测方法
const detcFilter = (detcList, taskDefkey) => {
  return detcList
}

const buttonClick = (btn, jsonData) => {
  const processor = _this.processor;
  const EquipChangeProcessor = {
    submit,
    applySave,
    tempSave,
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
defineExpose({})
</script>
<style lang='less'>

</style>
