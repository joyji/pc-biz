<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from "../../../appframe/Common/Workflow/WorkflowTaskProcessor";
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import {cache} from '@amix/tools';
import {onUnmounted} from "vue"; // 引入


const props = defineProps(['param']);

const insThis = {};

const _this = getCurrentInstance().proxy;
insThis.user = cache.getUser();


console.log(insThis.user);

const state = reactive({
  isSubmiting:false,
});

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const ready = (processor) => {
  insThis.processor = processor;
};

/** 无保存提交 */
const noSaveAndcommit = (processor, param) => {
  detcCommit(param, () => {
    TaskResolve.commit(param);
  });
}

/** 带保存的提交 */
const saveAndcommit = (processor, param) => {
  const paymentFlowInfo = insThis.processor.getSubRegionComponent("PaymentFlowInfo");

  paymentFlowInfo && paymentFlowInfo.saveAll().then(data => {
    _this.$Message.success('保存成功！');
    detcCommit(param, () => {
      TaskResolve.commit(param);
    });
  }).catch(err => {
    _this.$Message.error(err?.message || '保存失败！');
  })
};
/** 带风险探测的提交 */
const detcCommit = (param, cb) => {
  let dect = null;
  const detcReady = (dector) => {
    dect = dector;
  };
  const paramsObj = {
    params: {
      "applyId": param.applyId,
      "actionId": param.actionId,
      "taskDefKey": param.workflowTask.taskDefKey
    },
    code: 'PaymentApplyDetector',
    detcFilter: (detcList) => detectorFilter(detcList, param.workflowTask.taskDefKey)
  };
  let detectorModal = insThis.processor.openDetector(paramsObj, () => {
    detectorModal.close();
    cb && cb();
  });
}

const detectorFilter = (items, taskDefKey) => {
  if (taskDefKey !== 'PaymentApplyFlow_04') {
    items = items.filter(item => item.itemCode !== 'PaymentContractExecutor' && item.itemCode !== 'ProofVoucherExecutor');
  }
  return items;
}

/** 暂存 */
const saveInfo = () => {
  const paymentFlowInfo = insThis.processor.getSubRegionComponent("PaymentFlowInfo");
  paymentFlowInfo && paymentFlowInfo.saveAllWithoutValidate().then(() => {
    _this.$Message.success('保存成功！');
  }).catch(error => {
    _this.$Message.error('保存失败！');
  });
}

/** 05问题复核岗提交操作 */
const customSubmit05 = (processor, param) => {
  if(state.isSubmiting) return;

  const paymentFlowInfo = insThis.processor.getSubRegionComponent("PaymentFlowInfo");
  state.isSubmiting=true;
  paymentFlowInfo && paymentFlowInfo.saveAll().then(data => {
    _this.$Message.success('保存成功！');
    const taskDefKey = param.workflowTask.taskDefKey;// 当前节点
    // 判断当前登录人员有没有导师
    const ackPaymentResult = paymentFlowInfo.getAckPaymentResult();
    // 如果支付失败，且05-1节点或者05节点正式权限，需要根据支付渠道、结算方式，退回到指定的节点
    if (ackPaymentResult === '0' && (taskDefKey === 'PaymentApplyFlow_05-1' || (taskDefKey === 'PaymentApplyFlow_05' && insThis.user.userType === '2'))) {
      const actionId = param.actionId;
      const comment = insThis.processor.getComment();
      detcCommit(param, () => {
        _this.$rest.post(`/payment/doBackFront/${actionId}`, { comment: comment }, null, 'after').then((value) => {
          if (value && value.code === '00000000') {
            _this.$flexTabs.close(param.__id);
            param.preId && _this.$refresh(props.param.preId);
          } else {
            _this.$Message.error(value.msg || value);
          }
          state.isSubmiting=false;
        }).catch((error) => {
          _this.$Message.error(error.message);
          state.isSubmiting=false;
        });
      });
    } else {// 如果实际支付成功，则直接提交
      detcCommit(param, () => {
        TaskResolve.commit(param);
        state.isSubmiting=false;
      });
    }
  }).catch(err => {
    _this.$Message.error(err?.message || '保存失败！');
    state.isSubmiting=false;
  })
}

const buttonClick = (btn, params) => {
  console.log(params)
  const PaymentApplyProcessor = { saveAndcommit, saveInfo, noSaveAndcommit, customSubmit05 }
  const processor = insThis.processor;
  const { refresh } = props;
  const comment = insThis.processor.getComment()
  const param = {
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: insThis.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    },
  };
  btn.action.includes("=>") ? eval(btn.action)() : eval(btn.action);
};

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
    />
  );
};
defineExpose({
  saveAndcommit,
  saveInfo,
  noSaveAndcommit,
})
</script>
<style lang="less"></style>
