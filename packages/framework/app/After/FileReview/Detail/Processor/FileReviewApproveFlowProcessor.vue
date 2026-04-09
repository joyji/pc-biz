<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import { objectType } from 'ant-design-vue/es/_util/type';

const props = defineProps(["param", "btType", 'indexRefresh'])
const _this = getCurrentInstance().proxy;
const state = reactive({});
onMounted(() => { })

// 点对点退回
const handleBackFrontBySteps  = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam
  _this.$rest.get('/blaf/common/backFrontCheckSignStatus/' + pageParam?.objectId + '/FILE_REVIEW_APPROVE/FILE_REVIEW_APPROVE', {}, null, 'after').then(res => {
    if (res.code ==='00000000' && res.data) {
      TaskResolve.backFrontBySteps(param);
    } else {
      _this.$Message.error('当前流程中存在推送客户签约中/已签约的合同，如需退回，请先撤销签约')
    }
  }).catch(err => {
    console.log('error', err)
    _this.$Message.error(err.message)
  });
}

// 提交方法
const saveAndCommit = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam
  const FileReviewInfo = _this.processor.getSubRegionComponent("FileReviewInfo");
  const paramsObj = {
    params: {
      objectId: pageParam?.objectId
    },
    code: 'FileReviewApprove',
  };
  if (param.workflowTask.taskDefKey === 'FileReviewApproveFlow_001') {
    FileReviewInfo.saveData().then(res => {
      if (res) {
        const modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close();
          FileReviewInfo.indexRefresh();
        });
      }
    }).catch((err) => {
      _this.$Message.error(err.message)
    })
  } else if (param.workflowTask.taskDefKey === 'FileReviewApproveFlow_007') {
    const paramsObj = {
      params: {
        objectId: pageParam?.objectId
      },
      code: 'FileReviewLastApprove',// 租后文件审核终审岗位
    };
    FileReviewInfo.saveData().then(res => {
      if (res) {
        const modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close();
          FileReviewInfo.indexRefresh();
        });
      }
    }).catch((err) => {
      _this.$Message.error(err.message)
    })
  } else {
    TaskResolve.commit(param);
  }
};

const ready = (processor) => {
  _this.processor = processor;
}

const buttonClick = (btn, params) => {

  const FileReviewApproveFlowProcessor = {
    saveAndCommit, tmpSave,handleBackFrontBySteps
  }
  const comment = _this.processor.getComment();
  const processor = _this.processor;
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}


const tmpSave = (processor, param) => {
  const FileReviewInfo = _this.processor.getSubRegionComponent("FileReviewInfo");
  FileReviewInfo.tempSave().then(() => {
    _this.$Message.success('保存成功！')
  }).catch(e => {
    _this.$Message.error(e.message || '保存失败！')
  });
}

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
    />
  );
}
defineExpose({
  saveAndCommit,
  handleBackFrontBySteps 
})
</script>
