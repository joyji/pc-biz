<template>
  <component :is='_renderdetail'></component>
</template>

<script lang="jsx" setup>

import DeductionBefore from "./DeductionBefore.vue";
import Update from "./Update.vue";
import ContractBaseInfo from "./ContractBaseInfo.vue"

const _this = getCurrentInstance().proxy;
const insThis = {}
const props = defineProps(['param', 'readOnly']);

const state = reactive({
  "bizContractNo": props.param.bizContractNo,
  "boundDeuctionId": props.param.boundDeuctionId,
  "contractId": props.param.contractId,
  "readOnly": props.readOnly ? props.readOnly : props.param.readOnly
});

const rentBackPlanReady = async (volist) => {
  insThis.rentBackPlanReadyList = volist;
  if (!state.readOnly) {
    insThis.rentBackPlanReadyList.addButton([
      {
        name: '期末抵扣',
        onClick: endDecuctionHandle,
      },
      {
        name: '提前抵扣',
        onClick: deductionBeforeHandle,
      }
    ]);
  }
}

/**
 * 期末抵扣handle
 */
const endDecuctionHandle = () => {
  const dt = insThis.currentRentBackDetailReadyList.getData();
  if (dt.length > 0) {
    _this.$Modal.error({
      title: '期末抵扣失败',
      content: '请先删除【本次租金回笼明细】中数据后操作！'
    });
    return;
  }

  _this.$rest.get(`/bounddeduction/endBounddeDuctionValidate/${state.contractId}`).then((r) => {
    if (r.code === "500") {
      _this.$Modal.error({
        title: '期末抵扣失败',
        content: r.msg
      });
    } else {
      // 查询可以期末抵扣的数据
      _this.$rest.get(`/bounddeduction/endBounddeDuctionData/${state.contractId}/${state.boundDeuctionId}`).then((r) => {
        if (r.data.rent.length > 0) {
          insThis.currentBoundDeductionDetailReadyList.refresh();
          insThis.currentRentBackDetailReadyList.refresh();
          insThis.rentBackPlanReadyList.refresh();
          _this.$Message.success("操作成功");
        } else {
          _this.$Message.error("操作失败，没有可抵扣的末期租金");
        }
      });
    }
  });
}

// 本次租金回笼明细
const currentRentBackDetailReady = async (volist) => {
  insThis.currentRentBackDetailReadyList = volist;
  if (!state.readOnly) {
    insThis.currentRentBackDetailReadyList.addButton([
      {
        name: '修改',
        onClick: updateHandle,
      },
      {
        name: '删除',
        onClick: deleteHandle
      }
    ]);
  }
}

// 本次租金回笼明细
const currentRentBackDetailDataReady = (volist) => {
  insThis.currentRentBackDetailReadyList = volist;
}

const rentBackPlanDataReady = (volist) => {
  insThis.rentBackPlanReadyList = volist;
}

const deleteHandle = () => {
  // 删除选中的本次租金回笼明细
  const rows = insThis.currentRentBackDetailReadyList.getSelectedRows();
  if (rows.length === 0) {
    _this.$Message.info("请选择要操作的数据");
    return;
  }

  const rentBackDetailIds = [];
  rows.forEach((item, index) => {
    rentBackDetailIds.push(item.rentBackDetailId);
  });

  _this.$rest.post('/bounddeduction/delRentBackDetail', rentBackDetailIds).then((value) => {
    insThis.currentBoundDeductionDetailReadyList.refresh();
    insThis.currentRentBackDetailReadyList.refresh();
    insThis.rentBackPlanReadyList.refresh();
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const currentBoundDeductionDetailReady = async (volist) => {
  insThis.currentBoundDeductionDetailReadyList = volist;
}

/**
 * 提前抵扣
 */
const deductionBeforeHandle = () => {
  const rows = insThis.rentBackPlanReadyList.getSelectedRows();
  if (rows.length === 0) {
    _this.$Message.info("请选择要操作的数据");
    return;
  }
  if (rows.length > 1) {
    _this.$Message.info("仅可选择一条数据");
    return;
  }
  const row = rows[0];
  insThis.rentCapitalScheduleId = row.capitalScheduleId;
  insThis.modal = _this.$openModal(<DeductionBefore contractId={state.contractId} parentMethod={deductionCallBack} getModal={() => insThis.modal} />, {
    defaultButton: false,
    title: '可抵扣保证金',
    width: '50%'
  });
}

/**
 * 提前抵扣
 * @param bound
 */
const deductionCallBack = (bound) => {
  insThis.boundCapitalScheduleId = bound.capitalScheduleId
  _this.$rest.get(`/bounddeduction/beforeDeduction/${insThis.boundCapitalScheduleId}/${insThis.rentCapitalScheduleId}/${props.param.boundDeuctionId}`).then((r) => {
    insThis.currentBoundDeductionDetailReadyList.refresh();
    insThis.currentRentBackDetailReadyList.refresh();
    insThis.rentBackPlanReadyList.refresh();
    _this.$Message.success("生成租金回笼明细成功!", 5);
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

/**
 * 修改本次租金回笼明细
 */
const updateHandle = () => {
  const selectedRows = insThis.currentRentBackDetailReadyList.getSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.info("请选择要修改的数据")
    return;
  }
  if (selectedRows.length > 1) {
    _this.$Message.info("仅可选择一条数据")
    return;
  }
  const rentBackDetailId = selectedRows[0].rentBackDetailId
  const row = selectedRows[0]
  _this.$openModal(<Update rentBackDetailId={rentBackDetailId} row={row} />, {
    defaultButton: true,
    title: '修改本次租金回笼明细',
    width: '50%',
    onOk: (modal, component, btn) => {
      const detail = component.getData();
      if (detail.backPrincipal < 0) {
        _this.$Message.error("回笼本金不能小于0");
        return;
      }
      if (detail.backInterest < 0) {
        _this.$Message.error("回笼租息不能小于0");
        return;
      }
      if (detail.backRent <= 0) {
        _this.$Message.error("回笼租金需大于0");
        return;
      }
      if (detail.backRent.length === 0) {
        _this.$Message.error("回笼租金必填");
        return;
      }

      // 校验填值
      _this.$rest.get(`/bounddeduction/getBoundDeuctionAmt/${detail.boundDeuctionId}/${detail.rentCapitalScheduleId}/${detail.boundCapitalScheduleId}`).then((r) => {
        if (detail.backPrincipal > r.data.surplusCapitalAmt) {
          _this.$Message.error("本次回笼本金金额不能大于本金余额（" + r.data.surplusCapitalAmt + "）元");
        } else if (detail.backInterest > r.data.surplusInterest) {
          _this.$Message.error("本次回笼租息金额不能大于利息余额（" + r.data.surplusInterest + "）元");
        } else if (detail.backRent > r.data.boundSurplusAmt) {
          _this.$Message.error("期项为【" + detail.boundPeriod + "】的保证金可抵扣金额不足，请调整！");
        } else {
          // 修改后台数据
          _this.$rest.post('/bounddeduction/updateRentBackDetail', {
            "rentBackDetailId": detail.rentBackDetailId + "",
            "backRent": detail.backRent,
            "backPrincipal": detail.backPrincipal,
            "backInterest": detail.backInterest,
            "backDesc": detail.backDesc
          }).then((value) => {
            insThis.currentBoundDeductionDetailReadyList.refresh();
            insThis.currentRentBackDetailReadyList.refresh();
            insThis.rentBackPlanReadyList.refresh();
          }).catch(e => {
            _this.$Notify.error(e.message);
          });

          modal.close();  // 请求成功处理"
        }
      });
    },

    onCancel: (a, b) => {
    }
  });
}

/**
 * 返回本次租金回笼明细数据
 */
const getCurrentRentBackDetailList = () => {
  return insThis.currentRentBackDetailReadyList.getData()
}

/**
 * 返回本次保证金抵扣明细
 */
const getCurrentBoundDeductionDetailList = () => {
  return insThis.currentBoundDeductionDetailReadyList.getData()
}

const _renderdetail = () => {
  return (<div>
    <div>
      <Fieldset legend="合同基本信息">
        <ContractBaseInfo param={{boundDeuctionId: state.boundDeuctionId}} />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="租金回笼计划">
        <DataTable dataFormId="bounddeduction-rentBackPlan"
          formReady={rentBackPlanReady}
          dataReady={rentBackPlanDataReady}
          contextPath={"after"}
          selectionType="multiple"
          params={{ contractId: state.contractId }}
          pageSize={0}
          scroll={{y:240}}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="本次租金回笼明细">
        <DataTable dataFormId="bounddeduction-currentRentBackDetail"
          formReady={currentRentBackDetailReady}
          dataReady={currentRentBackDetailDataReady}
          selectionType="multiple"
          contextPath={"after"}
          params={{ boundDeuctionId: state.boundDeuctionId }}
          pageSize={0}
          scroll={{y:240}}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="本次保证金抵扣明细">
        <DataTable dataFormId="bounddeduction-currentBoundDeductionDetail"
          formReady={currentBoundDeductionDetailReady}
          contextPath={"after"}
          params={{ boundDeuctionId: state.boundDeuctionId }}
          pageSize={0}
          scroll={{y:240}}
        />
      </Fieldset>
    </div>
  </div>)
}

defineExpose({
  // 暴露方法供父组件调用
  getCurrentRentBackDetailList,
  getCurrentBoundDeductionDetailList
})
</script>
