<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["changeMatchAmt", "getCanUseAmt", "getMatchAmt", "getRentMatchAmt", "getScheduleMatchAmt", "refreshInfo", "statementId"]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  manualPenalty: false,
  confirmPenalty: false
});

const penaltyOptionalFormReady = (voList) => {
  _this.penaltyOptionalVoList = voList;
  _this.penaltyOptionalVoList.addButton([
    {
      name: "确定匹配",
      type: "primary",
      selectBind: true,
      permissionCode: "B246",
      onClick: confirmMatch,
    },
  ]);
};

/** 确定匹配 */
const confirmMatch = () => {
  if(state.confirmPenalty) {
    _this.$Message.error('请勿重复确定匹配！');
  }
  state.confirmPenalty = true;
  const rows = _this.penaltyOptionalVoList.getAllSelectedRows();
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
  const scheduleMatchAmt =
    (props.getScheduleMatchAmt && props.getScheduleMatchAmt()) || 0;
  if (scheduleMatchAmt > 0) {
    _this.$Message.error("该笔网银在核销资金的“已匹配”模块下有待核销数据，无法进行匹配核销操作，请进入相应的页签取消已匹配数据！");
    return;
  }

  const matchAmt = (props.getMatchAmt && props.getMatchAmt()) || 0;//已匹配金额
  const statementId = props.statementId;
  _this.$rest.post(`/fund/verification/confirmMatchPenalty/${statementId}`, rows, null, 'after').then((data) => {
    state.confirmPenalty = false;
    if (data.code === "00000000") {
      _this.$Message.success("匹配成功！");
      _this.penaltyOptionalVoList.refresh();
      _this.penaltyMacthVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "匹配失败");
    state.confirmPenalty = false;
  });
};

const penaltyMacthFormReady = (voList) => {
  _this.penaltyMacthVoList = voList;
  _this.penaltyMacthVoList.addButton([
    {
      name: "核销",
      type: "primary",
      permissionCode: "B247",
      onClick: manualVerificateSchedule,
    },
    {
      name: "取消匹配",
      type: "primary",
      selectBind: true,
      permissionCode: "B248",
      onClick: cancelMatch,
    },
  ]);
};

const penaltyMacthDataReady = (voList) => {
  _this.penaltyMacthVoList = voList;
  const dataList = _this.penaltyMacthVoList.getData();
  const matchAmt = dataList.reduce((a, b) => {
    return a + b.matchAmt;
  }, 0);
  props.changeMatchAmt && props.changeMatchAmt(3, matchAmt);
};

const manualVerificateSchedule = () => {
  const dataList = _this.penaltyMacthVoList.getData();
  if (!dataList || dataList.length == 0) {
    _this.$Message.error("已匹配列表数据为空，请匹配数据后再进行核销！");
    return;
  }

  const statementId = props.statementId;
  if(!state.manualPenalty) {
    state.manualPenalty = true;
    _this.$rest.post(`/fund/verification/manualVerificatePenalty/${statementId}`, {}, null, 'after').then((data) => {
      if (data) {
        _this.$Message.success("核销成功！");
        props.refreshInfo && props.refreshInfo();
        _this.penaltyOptionalVoList.refresh();
        _this.penaltyMacthVoList.refresh();
      }
      state.manualPenalty = false;
    }).catch((error) => {
      _this.$Message.error(error.message || "核销失败");
      state.manualPenalty = false;
    });
  }else {
    _this.$Message.error('核销中，请勿重复操作！');
  }
};
/** 取消匹配 */
const cancelMatch = () => {
  const rows = _this.penaltyMacthVoList.getSelectedRows();
  const detailIds = rows.map(row => row.detailId);

  _this.$rest.post(`/fund/verification/cancelMatch`, detailIds, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("取消匹配成功！");
      _this.penaltyOptionalVoList.refresh();
      _this.penaltyMacthVoList.refresh();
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
          dataFormId="fund-ManualVerificationPenaltyMacthList"
          formReady={penaltyMacthFormReady}
          dataReady={penaltyMacthDataReady}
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
          dataFormId="fund-ManualVerificationPenaltyOptionalList"
          formReady={penaltyOptionalFormReady}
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
