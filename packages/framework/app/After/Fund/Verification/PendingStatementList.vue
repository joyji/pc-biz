<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";
import TodayVerificationInfo from './TodayVerificationInfo.vue';

let _this = getCurrentInstance().proxy;

const props = defineProps({ param: Object });

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "自动核销",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      permissionCode: "B249",
      onClick: autoVerification,
    },
    {
      name: "人工核销",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      selectBind: true,
      permissionCode: "B250",
      onClick: manualVerification,
    },
    {
      name: "匹配人工查账",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      selectBind: true,
      permissionCode: "B251",
      onClick: manualRentRemind,
    },
    {
      name: "网银退还",
      type: "primary",
      selectBind: false,
      icon: "Icon-Btn-Add-2",
      permissionCode: "B252",
      onClick: bankBillReturn,
    },
    {
      name: "认领流水",
      type: "primary",
      icon: "Icon-Form-Select-Multiple-Nomal",
      selectBind: true,
      permissionCode: "B253",
      onClick: claimStatement,
    },
    {
      name: "解除认领",
      type: "primary",
      icon: "Icon-Btn-Delete2",
      selectBind: true,
      permissionCode: "B254",
      onClick: clearClaimStatement,
    },
    {
      name: "诉讼费核销",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      selectBind: true,
      permissionCode: "B255",
      onClick: verifyLawsuitFee,
    },
    // {
    //   name: "领入保证金池",
    //   type: "primary",
    //   icon: "Icon-Btn-Add-2",
    //   permissionCode: "B256",
    //   // onClick: addPayAnother,
    // },
    {
      name: "设为非业务流水",
      type: "primary",
      icon: "Icon-Btn-Edit",
      selectBind: true,
      permissionCode: "B257",
      onClick: changeStatementType,
    },
    {
      name: "查看今日自动核销情况",
      type: 'secondary',
      icon: "Icon-Btn-Details",
      permissionCode: "B258",
      onClick: viewTodayVerification,
    },
    {
      name: "填写备注",
      type: 'secondary',
      icon: "Icon-Btn-Edit",
      selectBind: true,
      permissionCode: "B259",
      onClick: editRemark,
    },
    {
      name: "导出Excel",
      type: 'secondary',
      icon: "Icon-Btn-Download-4",
      permissionCode: "B260",
      onClick: exportExcel,
    },
  ]);
};
/** 自动核销 */
const autoVerification = () => {
  _this.$rest
    .post(`/fund/statement/autoVerification`, {})
    .then((value) => {
      if (value.code === "00000000") {
        _this.$Message.success("自动核销成功！");
        tableRefresh && tableRefresh();
      } else {
        _this.$Message.error("自动核销失败！");
      }
    })
    .catch((error) => {
      _this.$Message.error(error.message || "自动核销失败！");
    });
};
/** 人工核销 */
const manualVerification = () => {
  const row = _this.voList.getSelectedRow();
  if (row.claimSystem !== "NewMinLease") {
    _this.$Message.error("请选择认领系统为新小微系统的数据！");
    return;
  }
  if (row.isCanVerification !== "Y") {
    _this.$Message.error("请选择是否可核销为是的数据！");
    return;
  }
  if (row.verificationStatus === "RedRushing") {
    _this.$Message.error("该网银流水正在红冲中，暂时无法进行人工核销！");
    return;
  }

  _this.$flexTabs.open(`人工核销`, "After/Fund/Verification/ManualVerificationInfo", {
    ...row,
    preId: _this.$param().__id,
  });
};
/** 匹配人工查账 */
const manualRentRemind = () => {
  const row = _this.voList.getSelectedRow();
  if (row.claimSystem !== "NewMinLease") {
    _this.$Message.error("请选择认领系统为新小微系统的数据！");
    return;
  }
  if (row.isCanVerification !== "Y") {
    _this.$Message.error("请选择是否可核销为是的数据！");
    return;
  }
  if (row.isMatchManual && row.isMatchManual === "Y") {
    _this.$Message.error("请选择匹配人工查账为空或否的数据！");
    return;
  }
  if (row.verificationStatus === "RedRushing") {
    _this.$Message.error("该网银流水正在红冲中，暂时无法进行人工查账！");
    return;
  }

  _this.$flexTabs.open(`匹配人工查账`, "After/Fund/Verification/ManualRentRemindInfo", {
    ...row,
    preId: props.param.__id,
  });
};
/** 网银退还 */
const bankBillReturn = () => {
  let isAssetManager = false;
  _this.$cache.getUser().roles.map(item => {
    if (item.code === 'R0514') {
      isAssetManager = true;
    }
  })
  const row = _this.voList.getSelectedRow();
  if(isAssetManager && !row) {
    _this.$Message.error("请选择要退还的流水！");
    return;
  }
  if (row && row.claimSystem !== "NewMinLease") {
    _this.$Message.error("请选择认领系统为新小微系统的数据！");
    return;
  }
  if (row && row.isCanVerification !== "Y") {
    _this.$Message.error("请选择是否可核销为是的数据！");
    return;
  }
  if (row && row.verificationStatus === "RedRushing") {
    _this.$Message.error("该网银流水正在红冲中，暂时无法进行网银退还！");
    return;
  }

  _this.$openLoading();
  _this.$rest.post(`/fund/bankbillreturn/startFlow`, {'statementId':row ? row?.statementId : ''}, null, 'after').then((value) => {
    if (value.code === "00000000") {
      _this.$flexTabs.open('网银退款详情', 'After/Fund/BankBillReturn/BankBillReturnApplyProcessor', {
        record: { taskId: value.data }, preId: _this.$param().__id
      });
      tableRefresh && tableRefresh();
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$Message.error(error.message || "红冲失败");
    _this.$closeLoading();
  });
};
/** 认领流水 */
const claimStatement = () => {
  const row = _this.voList.getSelectedRow();
  if (row.claimSystem.includes('NewMinLease')) {
    _this.$Message.error("此流水已被新小微认领，不可重复认领！");
  } else if (row.claimSystem === "NotHave") {
    claimCallStatementSystem(row);
  } else {
    _this.$Modal.confirm({
      title: "认领确认",
      content: "该笔网银流水已被认领，请确认是否继续认领！",
      onOk: () => {
        claimCallStatementSystem(row);
      },
      onCancel: () => { },
    });
  }
};

const claimCallStatementSystem = (row) => {
  _this.$openLoading();
  const statementIds = [row.statementId];
  _this.$rest.post(`/fund/statement/claimStatement`, statementIds, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("认领成功！");
      tableRefresh();
    } else {
      _this.$Message.error(data.msg || "认领失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$Message.error(error.message || "认领失败");
    _this.$closeLoading();
  });
}

/** 解除认领 */
const clearClaimStatement = () => {
  const row = _this.voList.getSelectedRow();
  if (!row.claimSystem.includes('NewMinLease')) {
    _this.$Message.error("此流水未被新小微认领，不可解除认领！");
    return;
  }
  _this.$openLoading();
  const statementIds = [row.statementId];
  _this.$rest.post(`/fund/statement/clearClaimStatement`, statementIds, null, 'after').then((data) => {
    if (data.code === "00000000") {
      _this.$Message.success("解除认领成功！");
      tableRefresh();
    } else {
      _this.$Message.error(data.msg || "解除认领失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$Message.error(error.message || "解除认领失败");
    _this.$closeLoading();
  });
};
/** 诉讼费核销 */
const verifyLawsuitFee = () => {
  const row = _this.voList.getSelectedRow();
  if (row.claimSystem !== "NewMinLease") {
    _this.$Message.error("请选择认领系统为新小微系统的数据！");
    return;
  }
  if (row.isCanVerification !== "Y") {
    _this.$Message.error("请选择是否可核销为是的数据！");
    return;
  }
  if (row.verificationStatus === "RedRushing") {
    _this.$Message.error("该网银流水正在红冲中，暂时无法进行诉讼费核销！");
    return;
  }

  _this.$flexTabs.open(`诉讼费核销`, "After/Fund/Verification/LawsuitFeeVerificationInfo", {
    ...row,
    preId: _this.$param().__id,
  });
}
/** 设为非业务流水 */
const changeStatementType = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openLoading();
  const statementIds = [row.statementId];
  _this.$rest
    .post(`/fund/statement/changeStatementType/${"NotBusiness"}`, statementIds)
    .then((data) => {
      if (data) {
        _this.$Message.success("修改成功！");
      }
      tableRefresh();
      _this.$closeLoading();
    })
    .catch((error) => {
      _this.$Message.error(error.message || "修改失败");
      _this.$closeLoading();
    });
};

const viewTodayVerification = () => {
  _this.$openModal(<TodayVerificationInfo />,
    {
      title: "今日核销明细",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        modal.close();
      },
    }
  );
};
/** 填写备注 */
const editRemark = () => {
  const row = _this.voList.getSelectedRow();

  const formReady = (info) => {
    _this.remarkInfo = info;
  };

  _this.$openModal(
    <DetailInfo
      dataFormId="fund-PendingStatementRemarkInfo"
      formReady={formReady}
      contextPath="after"
      params={{ statementId: row.statementId }}
    />,
    {
      title: "填写备注",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        _this.remarkInfo.saveData((errors, values) => {
          if (!errors) {
            modal.close();
            tableRefresh();
          } else {
            btn.setDisabled(false);
          }
        });
      },
    }
  );
};
/** 导出Excel */
const exportExcel = () => {
  _this.voList.exportExcel(true, "待处理流水.xlsx");
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="fund-PendingStatementList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
      enableSubTotal
      distinctAutoSearch={true}
    />
  );
};
</script>
