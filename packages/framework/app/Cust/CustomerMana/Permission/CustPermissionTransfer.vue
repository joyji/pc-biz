<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});
onMounted(() => {
})

//暂存
const stashApply = (processor,param) => {
  let permissionTransfer = processor.getSubRegionComponent('PermissionTransfer')

  permissionTransfer.tempSave().then(()=>{
    _this.$Message.success('保存成功！')

  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败！')

  })
}

const taskDefKey = props?.param?.record?.taskDefkey;
//提交
const commit = (processor,param) => {
  let permissionTransfer = processor.getSubRegionComponent('PermissionTransfer')
  permissionTransfer.save().then(res=>{
    if(permissionTransfer.checkHandoverType() ){
    _this.$Message.error('离职交接时，需移交自己拥有归属权的全部客户。')
      if('CustTransfer_task01' === taskDefKey){
        return ;
      }
    }
    if(permissionTransfer.getInfo().getValue('transferType') === '1' && permissionTransfer.getList().getData().length > 0 &&taskDefKey==='task03'){
      _this.$Modal.confirm({
        title: '确认',
        content:permissionTransfer.getInfo().getValue('createdByVirName')+'为离职交接，请确认该用户已完成其具有归属权的全部客户移交？',
        onOk: () => {
          TaskResolve.commit(param)
        },
        onCancel: () => {
        }
      })
    }else{
      TaskResolve.commit(param)

    }

  }).catch(e=>{
    _this.$Message.error(typeof(e)==='string'?e:e&&e.message||'提交失败！')
  })
}


const ready = (processor) => {
  _this.processor = processor;
}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const CustPermissionTransfer = {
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

const render = () => {
  return <WorkflowTaskProcessor ready={ready}
                                buttonClick={buttonClick} param={props.param} />;
}
 
</script>
<style lang='less'>

</style>
