<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from "../../../../appframe/Common/Workflow/WorkflowTaskProcessor";
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const roles = _this.$cache.getUser().roles;

const ready = (processor) => {
  _this.processor = processor;
};
/** 保存 */
const saveData = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRBankBillReturnApplyInfo");
  const taskDefKey = applyInfo.props.param?.workflowTask?.taskDefKey;
  if (applyInfo.props.param.isAssentManagerStart === undefined || applyInfo.props.param?.isAssentManagerStart) {
    // 资管发起
    Promise.all([
      applyInfo._this.returnInfoVoInfo.saveWithoutValidate(), // 退款信息 老
      // applyInfo._this.bankInfoVoInfo.saveWithoutValidate() // 网银信息
    ]).then((res) => {
      _this.$Message.success('保存成功');
    }).catch((error) => {
      console.log(error);
    });
  } else {
    // 申请信息跟着退款信息模板保存
    // applyInfo._this.billReturnInfo.setValue('applyDesc', applyInfo._this.statementInfo.getValue('applyDesc'));
    // 项目经理发起
    Promise.all([
      applyInfo._this.statementInfo.saveWithoutValidate(), // 申请信息
      (taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.returnInfoVoInfo.saveWithoutValidate(), // 退款信息 老
      // (taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.bankInfoVoInfo.saveWithoutValidate(), // 网银信息
      !(taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.billReturnInfo.saveWithoutValidate() // 退款信息 新
    ]).then((res) => {
      _this.$Message.success('保存成功');
    }).catch((error) => {
      console.log(error);
    });
  }
};
/** 首岗提交 */
const firstCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRBankBillReturnApplyInfo");
  const taskDefKey = applyInfo.props.param?.workflowTask?.taskDefKey;
  if (applyInfo.props.param.isAssentManagerStart === undefined
      || taskDefKey ==='BankBillReturnApplyFlow_02'
      || applyInfo.props.param?.isAssentManagerStart) {
    // 资管发起
    Promise.all([
      applyInfo._this.returnInfoVoInfo.saveData(), // 退款信息 老
      // applyInfo._this.bankInfoVoInfo.saveData() // 网银信息
    ]).then((res) => {
      if (res) {
        const payId = applyInfo.getPayId();
        _this.$rest.post(`/fund/bankbillreturn/commitCheck/${payId}`, {}, null, 'after').then((value) => {
          if (value.code === "00000000") {
            TaskResolve.commit(param);
          } else {
            // 进行提示
            _this.$Modal.confirm({
              title: "提交确认",
              content: value.msg,
              onOk: () => {
                TaskResolve.commit(param);
              },
              onCancel: () => {
              },
            });
          }
        }).catch((error) => {
          _this.$Message.error(error.message || "校验失败");
        });
      } else {
        _this.$Message.error("保存失败！");
      }
    }).catch((error) => {
      _this.$Message.error(error.message || "保存失败");
    });
  } else {
    // 申请信息跟着退款信息模板保存
    // applyInfo._this.billReturnInfo.setValue('applyDesc', applyInfo._this.statementInfo.getValue('applyDesc'));
    // 项目经理发起
    Promise.all([
      applyInfo._this.statementInfo.saveData(), // 申请信息
      (taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.returnInfoVoInfo.saveData(), // 退款信息 老
      // (taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.bankInfoVoInfo.saveData(), // 网银信息
      !(taskDefKey === 'BankBillReturnApplyFlow_02') && applyInfo._this.billReturnInfo.saveData() // 退款信息 新
    ]).then((res) => {
      TaskResolve.commit(param);
    }).catch((error) => {
      _this.$Message.error(error.message || "提交失败！");
    });
  }
};

/** 征求他人意见 */
const takeAdvice = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRBankBillReturnApplyInfo");
  applyInfo.savePayInfo().then((ret) => {
    if (ret) {
      TaskResolve.takeAdvice(param);
    } else {
      _this.$Message.error("保存失败！");
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "保存失败");
  });
}

/** 转他人处理 */
const deliverTo = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRBankBillReturnApplyInfo");
  applyInfo.savePayInfo().then((ret) => {
    if (ret) {
      TaskResolve.deliverTo(param);
    } else {
      _this.$Message.error("保存失败！");
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "保存失败");
  });
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const BankBillReturnApplyProcessor = { saveData, firstCommit, takeAdvice, deliverTo };
  const { refresh } = props;
  let comment = _this.processor.getComment();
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
    },
  };
  btn.action.includes("=>") ? eval(btn.action)() : eval(btn.action);
};

const render = () => {
  return (
    <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />
  );
};
</script>
