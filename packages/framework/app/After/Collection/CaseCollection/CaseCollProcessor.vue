<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;
let timer = null;
// 是否保存过
let isSave = false;
let isModalSave = '0';

_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;
_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;
_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;


onMounted(() => {
  if (!props.param.record.custId) {
    // 获取还款主体，刷新
    _this.$rest.get(`/collection/case/getPayerBycollId/${props.param.record.objectId}`, {}, null, 'after')
        .then((data) => {
          debugger
          props.param.record.custId = data;
        }).catch((res) => {
    });
  }
  // else {
  //   props.param.record.custId;
  //   setTimeout(()=>{
  //     _this.contactVolist?.refresh();
  //   },400)
  // }
})



const ready = (processor) => {
  _this.processor = processor;
}

const saveData = (param) => {
  const pageParamStr = param.record.pageParam;
  const id = JSON.parse(pageParamStr || {}).id;
  let payer = JSON.parse(pageParamStr || {}).payer;
  debugger
  payer = param.record.custId;

  if (isSave && !timer) {
    // 超过1分钟
    isModalSave = '1';
    // 弹窗
    _this.$Modal.confirm({
      title: '提示',
      content: '当前已发送过短信，是否再次发送?',
      onOk: () => {
        _this.$openLoading('', 2000)
        // 调接口
        _this.$rest.post(`/collection/case/saveCaseCollRecord/${id}/${payer}/${isModalSave}`, {}, null, 'after')
          .then((res) => {
            _this.$closeLoading();
            if (res !== null) {
              _this.$Message.success("保存成功");
              refresh();// 局部刷2个列表
              isModalSave = '0';
              timer = setTimeout(() => {
                console.log('---案件催收弹窗定时器过时------');
                timer = null;
              }, 10 * 1000);
            }
          }).catch((res) => { _this.$closeLoading(); _this.$Message.error(res.message) });
      },
      oncancel: (a, b) => { }
    });
  } else {
    _this.$openLoading();
    _this.$rest.post(`/collection/case/saveCaseCollRecord/${id}/${payer}/${isModalSave}`, {}, null, 'after')
      .then((res) => {
        // 判断存在未保存数据，才给保存过的标识
        if (res > 0) {
          isSave = true;
        }
        _this.$closeLoading();
        if (res !== null) {
          _this.$Message.success("保存成功");
          // _this.$flexTabs.refresh();
          refresh();
          isModalSave = '0';
          timer = setTimeout(() => {
            console.log('---案件催收定时器过时------');
            timer = null;
          }, 10 * 1000);
        }
      }).catch((res) => {
        _this.$closeLoading();
        _this.$Message.error(res.message)
      })
  }
};

const cancelData = (param) => {
  const pageParamStr = param.record.pageParam;
  const id = JSON.parse(pageParamStr || {}).id;
  _this.$rest.post(`/collection/case/cancelCaseCollRecord/${id}`, {}, null, 'after')
    .then((res) => {
      if (res !== null) {
        _this.$Message.success("取消成功");
        _this.$flexTabs.refresh();
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};

const refresh = () => {
  const collFollowRecord = _this.processor.getSubRegionComponent("CollFollowRecord");
  collFollowRecord.refresh();
}

const buttonClick = (btn,jsonData) => {
  const CaseCollProcessor = {
    saveData,
    cancelData
  }
  const comment = '1';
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
  return <WorkflowTaskProcessor showSignComment={false} buttonClick={buttonClick} ready={ready} param={props.param} resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
    feedbackStatusUrl={_this.feedbackStatusUrl}  showReqNo={false} />;
}
defineExpose({
  saveData,
  cancelData
})
</script>
