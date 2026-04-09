<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import ManualRentRemindEditInfo from "./ManualRentRemindEditInfo.vue";
const props = defineProps({ param: Object });

console.log(props.param)

const _this = getCurrentInstance().proxy;

const state = reactive({
  infoLoading: false,
});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
};

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  state.infoLoading = true;
};

/** 修改匹配金额 */
const changeMatchAmt = (changeAmt) => {
  const amount = _this.voinfo.getValue("amount");
  const useAmt = _this.voinfo.getValue("useAmt");
  const alreadyMatchAmt = _this.voinfo.getValue("alreadyMatchAmt");

  _this.voinfo.setValue("matchAmt", changeAmt);
  const canUseAmt = amount - useAmt - alreadyMatchAmt - changeAmt;
  _this.voinfo.setValue("canUseAmt", parseFloat(canUseAmt.toFixed(2)));
};

const getMatchAmt = () => {
  return _this.voinfo.getValue("matchAmt");
};

const getCanUseAmt = () => {
  return _this.voinfo.getValue("canUseAmt");
};

const remindOptionalFormReady = (voList) => {
  _this.voList1 = voList;
  _this.voList1.addButton([
    {
      name: "确定匹配",
      type: "primary",
      selectBind: true,
      onClick: confirmMatch,
    },
  ]);
};

/** 确定匹配 **/
const confirmMatch = () => {
  const rows = _this.voList1.getAllSelectedRows();
  const canUseAmt = getCanUseAmt() || 0;
  if (canUseAmt <= 0) {
    _this.$Message.error("该笔网银已无可核销金额用于手工匹配！");
    return;
  }

  const matchAmt = getMatchAmt() || 0;
  const statementId = props.param.statementId;
  _this.$rest.post(`/fund/manualRentRemind/confirmMatchRent/${statementId}`, rows, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("匹配成功！");
      _this.voList1.refresh();
      _this.voList2.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "匹配失败");
  });
};

const remindMacthFormReady = (voList) => {
  _this.voList2 = voList;
  _this.voList2.addButton([
    {
      name: "领入",
      type: "primary",
      onClick: showIn,
    },
    {
      name: "修改",
      type: "primary",
      selectBind: true,
      onClick: edit,
    },
    {
      name: "取消匹配",
      type: "primary",
      selectBind: true,
      onClick: cancelMatch,
    },
  ]);
};

const remindMacthDataReady = (voList) => {
  _this.voList2 = voList;
  const dataList = _this.voList2.getData();
  const matchAmt = dataList.reduce((a, b) => {
    return a + b.matchAmt;
  }, 0);
  changeMatchAmt(matchAmt);
};
/** 领入 */
const showIn = () => {
  _this.$openLoading()
  const statementId = props.param.statementId;
  _this.$rest.post(`/fund/manualRentRemind/showIn/${statementId}`, {}, null, 'after').then((data) => {
    _this.$closeLoading()
    if (data.code === "00000000") {
      _this.$Message.success("领入成功！");
      _this.$flexTabs.close(props.param.__id);
      _this.$flexTabs.refresh(props.param?.preId);
    }
  }).catch((error) => {
    _this.$closeLoading()
    _this.$Message.error(error.message || "领入失败");
  });
};
/** 修改 */
const edit = () => {
  const row = _this.voList2.getSelectedRow();

  const canUseAmt = getCanUseAmt() + row.matchAmt;
  _this.$openModal(<ManualRentRemindEditInfo id={row.detailId} canUseAmt={canUseAmt} />, {
    defaultButton: true,
    title: "修改网银匹配租金计划",
    width: "75%",
    minWidth: "650px",
    onOk: (modal, component, btn) => {
      component.saveData().then((data) => {
        if (data.code === "00000000") {
          _this.$Message.success("修改成功！");
          _this.voList2.refresh();
        }
        btn.setLoading(false);
        modal.close();
      }).catch((error) => {
        btn.setLoading(false);
        _this.$Message.error(error);
      });
    },
    onCancel: (a, b) => { },
  });
};
/** 取消匹配 */
const cancelMatch = () => {
  const row = _this.voList2.getSelectedRow();

  _this.$rest.post(`/fund/manualRentRemind/cancelMatch/${row.detailId}`, {}, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("取消匹配成功！");
      _this.voList1.refresh();
      _this.voList2.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "取消匹配失败");
  });
};

const render = () => {
  return (
    <div>
      <Fieldset legend={"网银基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-FundStatementInfoForRemind"
          params={{
            statementId: props.param.statementId,
          }}
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
        />
      </Fieldset>
      {state.infoLoading && (
        <div>
          <Fieldset legend={"已匹配"} showArrow={true}>
            <DataTable
                dataFormId="fund-ManualRentRemindMacthList"
                formReady={remindMacthFormReady}
                dataReady={remindMacthDataReady}
                contextPath="after"
                pageSize={0}
                params={{ statementId: props.param.statementId }}
            />
          </Fieldset>
          <Fieldset legend={"待匹配"} showArrow={true}>
            <DataTable
              dataFormId="fund-ManualRentRemindOptionalList"
              formReady={remindOptionalFormReady}
              contextPath="after"
              params={{ statementId: props.param.statementId }}
              selectionType={"multiple"}
              majorKey={"capitalScheduleId"}
            />
          </Fieldset>
        </div>
      )}
    </div>
  );
};
</script>
