<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param"]);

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

  _this.voinfo.setValue("matchAmt", changeAmt);
  const canUseAmt = amount - useAmt - changeAmt;
  _this.voinfo.setValue("canUseAmt", canUseAmt);
};

const getMatchAmt = () => {
  return _this.voinfo.getValue("matchAmt");
};

const getCanUseAmt = () => {
  return _this.voinfo.getValue("canUseAmt");
};

const lawsuitFeeOptionalFormReady = (voList) => {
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
  _this.$rest.post(`/fund/verification/confirmMatchLawsuitFee/${statementId}/${matchAmt}`, rows, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("匹配成功！");
      _this.voList1.refresh();
      _this.voList2.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "匹配失败");
  });
};

const lawsuitFeeMacthFormReady = (voList) => {
  _this.voList2 = voList;
  _this.voList2.addButton([
    {
      name: "核销",
      type: "primary",
      onClick: showIn,
    },
    {
      name: "取消匹配",
      type: "primary",
      selectBind: true,
      onClick: cancelMatch,
    },
  ]);
};
const lawsuitFeeMacthDataReady = (voList) => {
  _this.voList2 = voList;
  const dataList = _this.voList2.getData();
  const matchAmt = dataList.reduce((a, b) => {
    return a + b.matchAmt;
  }, 0);
  changeMatchAmt(matchAmt);
};
/** 核销 */
const showIn = () => {
  const dataList = _this.voList2.getData();
  if (!dataList || dataList.length === 0) {
    _this.$Message.error("已匹配列表数据为空，请匹配数据后再进行核销！");
    return;
  }

  const statementId = props.param.statementId;
  _this.$rest.post(`/fund/verification/verifyLawsuitFee/${statementId}`, {}, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("核销成功！");
      _this.voinfo.refresh().then(() => {
        _this.voList1.refresh();
        _this.voList2.refresh();
      });
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "核销失败");
  });
};
/** 取消匹配 */
const cancelMatch = () => {
  const rows = _this.voList2.getSelectedRows();
  const detailIds = rows.map(row => row.detailId);

  _this.$rest.post(`/fund/verification/cancelMatchLawsuitFee`, detailIds, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("取消匹配成功！");
      _this.voinfo.refresh().then(() => {
        _this.voList1.refresh();
        _this.voList2.refresh();
      });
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
          dataFormId="fund-FundStatementInfoForLawsuitFee"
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
          <Fieldset legend={"待匹配"} showArrow={true}>
            <DataTable
              dataFormId="fund-LawsuitFeeOptionalList"
              formReady={lawsuitFeeOptionalFormReady}
              contextPath="after"
              params={{ statementId: props.param.statementId }}
              selectionType={"multiple"}
              majorKey={"feeId"}
            />
          </Fieldset>
          <Fieldset legend={"已匹配"} showArrow={true}>
            <DataTable
              dataFormId="fund-LawsuitFeeMacthList"
              formReady={lawsuitFeeMacthFormReady}
              dataReady={lawsuitFeeMacthDataReady}
              contextPath="after"
              params={{ statementId: props.param.statementId }}
              showPagination={false}
              pageSize={100}
              majorKey={"detailId"}
              selectionType={"multiple"}
            />
          </Fieldset>
        </div>
      )}
    </div>
  );
};
</script>
