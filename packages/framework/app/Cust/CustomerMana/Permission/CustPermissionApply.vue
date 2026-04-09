<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

import { Message } from '@amix/components';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});
onMounted(() => {
})

//暂存
const stashApply = (processor,param) => {
  let permissionApply = processor.getSubRegionComponent('PermissionApply')

  permissionApply.tempSave().then(()=>{
    _this.$Message.success('保存成功！')
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败！')

  })
}
//提交
const commit = (processor,param) => {
  let permissionApply = processor.getSubRegionComponent('PermissionApply')
  permissionApply.save().then(res=>{
    TaskResolve.commit(param)
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败！')
  })
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const CustPermissionApply = {
    stashApply,
    commit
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

const ready = (processor) => {
  _this.processor = processor;
}
const linkClick = (link, pageParam) => {
  return {
    ...link,
    name: `${pageParam.planName}-${link.name}`
  };
}

const render = () => {
  return <WorkflowTaskProcessor ready={ready}
                                buttonClick= {buttonClick} param={props.param} />;
}
 
</script>
<style lang='less'>

</style>
