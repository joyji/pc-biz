<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import ManualVerificationRentDeductList from './ManualVerificationRentDeductList.vue';

const props = defineProps(["changeMatchAmt", "getCanUseAmt", "getMatchAmt", "getRentMatchAmt", "getPenaltyMatchAmt", "refreshInfo", "statementId"]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  manualSchedule: false,
  confirmSchedule: false
});

const scheduleOptionalFormReady = (voList) => {
  _this.scheduleOptionalVoList = voList;
  _this.scheduleOptionalVoList.addButton([
    {
      name: "确定匹配",
      type: "primary",
      selectBind: true,
      permissionCode: "B242",
      onClick: confirmMatch,
    },
  ]);
};

/** 确定匹配 */
const confirmMatch = () => {
  if(state.confirmSchedule) {
    _this.$Message.error('请勿重复确定匹配！');
  }
  state.confirmSchedule = true;
  const rows = _this.scheduleOptionalVoList.getAllSelectedRows();
  const canUseAmt = (props.getCanUseAmt && props.getCanUseAmt()) || 0;
  if (canUseAmt <= 0) {
    _this.$Message.error("该笔网银已无可核销金额用于手工匹配！");
    return;
  }

  const rentMatchAmt = (props.getRentMatchAmt && props.getRentMatchAmt()) || 0;
  if (rentMatchAmt > 0) {
    _this.$Message.error("该笔网银在核销租金的“已匹配”模块下有待核销数据，无法进行匹配核销操作，请进入相应的页签取消已匹配数据！");
    return;
  }
  const penaltyMatchAmt = (props.getPenaltyMatchAmt && props.getPenaltyMatchAmt()) || 0;
  if (penaltyMatchAmt > 0) {
    _this.$Message.error("该笔网银在罚息回笼的“已匹配”模块下有待核销数据，无法进行匹配核销操作，请进入相应的页签取消已匹配数据！");
    return;
  }

  const matchAmt = (props.getMatchAmt && props.getMatchAmt()) || 0;// 已匹配金额
  const statementId = props.statementId;
  _this.$rest.post(`/fund/verification/confirmMatchSchedule/${statementId}`, rows, null, 'after').then((data) => {
    state.confirmSchedule = false;
    if (data.code === "00000000") {
      _this.$Message.success("匹配成功！");
      _this.scheduleOptionalVoList.refresh();
      _this.scheduleMacthVoList.refresh();
    }
  }).catch((error) => {
    state.confirmSchedule = false;
    _this.$Message.error(error.message || "匹配失败");
  });
};

const scheduleMacthFormReady = (voList) => {
  _this.scheduleMacthVoList = voList;
  _this.scheduleMacthVoList.addButton([
    {
      name: "核销",
      type: "primary",
      permissionCode: "B243",
      onClick: manualVerificateSchedule,
    },
    {
      name: "保证金抵扣",
      type: "primary",
      permissionCode: "B244",
      onClick: manualDeduction
    },
    {
      name: "取消匹配",
      type: "primary",
      selectBind: true,
      permissionCode: "B245",
      onClick: cancelMatch,
    },
  ]);
};

const scheduleMacthDataReady = (voList) => {
  _this.scheduleMacthVoList = voList;
  const dataList = _this.scheduleMacthVoList.getData();
  const matchAmt = dataList.reduce((a, b) => {
    return a + b.matchAmt;
  }, 0);
  props.changeMatchAmt && props.changeMatchAmt(2, matchAmt);
};
/** 核销 */
const manualVerificateSchedule = () => {
  const dataList = _this.scheduleMacthVoList.getData();
  if (!dataList || dataList.length === 0) {
    _this.$Message.error("已匹配列表数据为空，请匹配数据后再进行核销！");
    return;
  }

  const statementId = props.statementId;
  if(!state.manualSchedule) {
    state.manualSchedule = true;
    _this.$rest.post(`/fund/verification/canDeduct/${statementId}`, {}, null, 'after').then((data) => {
      if (data.code === "00000000") {
        // 存在满足抵扣的合同，进行提示
        _this.$Modal.confirm({
          title: "抵扣确认",
          content: "当前合同满足保证金抵扣条件，请先进行保证金抵扣！",
          onOk: () => {
            verificationAction(statementId);
          },
          onCancel: () => { },
        });
      } else {
        verificationAction(statementId);
      }
    }).catch((error) => {
      _this.$Message.error(error.message || "核销失败");
    });
  }else {
    _this.$Message.error('核销中，请勿重复操作！');
  }
};
/** 核销动作 */
const verificationAction = (statementId) => {
  _this.$rest.post(`/fund/verification/manualVerificateSchedule/${statementId}`, {}, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("核销成功！");
      props.refreshInfo && props.refreshInfo();
      _this.scheduleOptionalVoList.refresh();
      _this.scheduleMacthVoList.refresh();
    }
    state.manualSchedule = false;
  }).catch((error) => {
    _this.$Message.error(error.message || "核销失败");
    state.manualSchedule = false;
  });
};
/** 保证金抵扣 */
const manualDeduction = () => {
  const dataList = _this.scheduleMacthVoList.getData();
  if (!dataList || dataList.length === 0) {
    _this.$Message.error("已匹配列表数据为空，请匹配数据后再进行保证金抵扣！");
    return;
  }

  const statementId = props.statementId;
  _this.$rest.post(`/fund/verification/canDeduct/${statementId}`, {}, null, 'after').then((value) => {
    if (value.code === "00000000") {
      const contractIds = value.data;
      _this.$openModal(<ManualVerificationRentDeductList contractIds={contractIds} />, {
        defaultButton: true,
        title: '保证金抵扣明细',
        // width: '30%',
        onOk: (modal, component, btn) => {
          _this.$openLoading('抵扣执行中...', 2000,{maxHeight:'unset', height: '800px'});
          component.manualDeduction().then((result) => {
            _this.$closeLoading();
            if (result.code === "00000000") {
              modal.close()
              _this.$Message.success("保证金抵扣成功！");
              _this.scheduleOptionalVoList.refresh();
              _this.scheduleMacthVoList.refresh();
            } else {
              btn.setLoading(false)
              _this.$Message.error("保证金抵扣失败！");
            }
          }).catch((error) => {
            _this.$closeLoading();
            btn.setLoading(false)
            _this.$Message.error(error.message || "保证金抵扣失败！");
          })
        }
      })
    } else {
      _this.$Message.error(value.msg);
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "获取保证金可抵扣合同信息失败");
  });
};
/** 取消匹配 */
const cancelMatch = () => {
  const rows = _this.scheduleMacthVoList.getSelectedRows();
  const detailIds = rows.map(row => row.detailId);

  _this.$rest.post(`/fund/verification/cancelMatch`, detailIds, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("取消匹配成功！");
      _this.scheduleOptionalVoList.refresh();
      _this.scheduleMacthVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "取消匹配失败");
  });
};

const render = () => {
  return (
    <div>
      <Fieldset legend={"已匹配"} showArrow={true}>
        <DataTable
          dataFormId="fund-ManualVerificationScheduleMacthList"
          formReady={scheduleMacthFormReady}
          dataReady={scheduleMacthDataReady}
          contextPath="after"
          params={{ statementId: props.statementId }}
          showPagination={false}
          pageSize={100}
          majorKey={"detailId"}
          selectionType={"multiple"}
          enableSubTotal
        />
      </Fieldset>
      <Fieldset legend={"待匹配"} showArrow={true}>
        <DataTable
          dataFormId="fund-ManualVerificationScheduleOptionalList"
          formReady={scheduleOptionalFormReady}
          contextPath="after"
          params={{ statementId: props.statementId }}
          selectionType={"multiple"}
          majorKey={"capitalScheduleId"}
          enableSubTotal
        />
      </Fieldset>
    </div>
  );
};
</script>
