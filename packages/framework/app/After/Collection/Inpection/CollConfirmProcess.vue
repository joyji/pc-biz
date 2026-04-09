<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;


_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const ready = (processor) => {
  _this.processor = processor;

}

const saveData = (processor, param) => {

  const collConfirmFollow = _this.processor.getSubRegionComponent("CollConfirmFollow");
  collConfirmFollow.saveData();

};
const submitData = (processor, param) => {
  const collConfirmFollow = _this.processor.getSubRegionComponent("CollConfirmFollow");
  let selectData = collConfirmFollow.getSelectData();
  const taskFile = _this.processor.getSubRegionComponent("TaskFile");
  let docList = taskFile.getSelectData();
  // 必填
  let isCheck = false;
  // 检查数据状态为
  selectData.forEach(item => {
    if (!item.actualCollDate) {
      isCheck = true;
    }
  });
  if (isCheck) {
    _this.$Message.error("请设置实际催收日期！");
    return;
  }
  let suff = [
      'jpg',
      'jpeg',
      'png',
      'gif',
      'wmv',
      'mpeg',
      'mp4',
      'avi',
      'mov'
  ];
  isCheck = false;
  // 没上传附件
  let filter = docList.filter(item => item.uniqueCode === 'phone' && !item.itemCode && item.name);
  isCheck = filter.length === 0 ? true : false;
  if (!isCheck) {
    filter.forEach(item => {
      let index = item.name.lastIndexOf('.');
      if (index !== -1) {
        let fileType = item.name.substring(index + 1, item.name.length).toLowerCase();
        if (!suff.includes(fileType)) {
          isCheck = true;
        }
      }
    });
  }
  if (isCheck) {
    _this.$Message.error("请上传现场拍照/视频，格式：jpg、jpeg、png、gif、wmv、mpeg、mp4、avi、mov;");
    return;
  }
  if (filter.length > 9) {
    _this.$Message.error("现场拍照/视频附件，最多上传9个！");
    return;
  }

  collConfirmFollow.submitData(()=>{
    TaskResolve.commit(param);
  });
}

const refresh = () => {
  const CollConfirmFollow = _this.processor.getSubRegionComponent("CollConfirmFollow");
  CollConfirmFollow.refresh();
}

const buttonClick = (btn) => {
  const processor = _this.processor;

  const CollConfirmProcess = {
    saveData,
    submitData
  }
  const comment = _this.processor.getComment();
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
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor showSignComment={false} showReqNo={true} buttonClick={buttonClick} ready={ready} param={props.param} resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
    feedbackStatusUrl={_this.feedbackStatusUrl}  />;
}
defineExpose({
  saveData,
  submitData
})
</script>
