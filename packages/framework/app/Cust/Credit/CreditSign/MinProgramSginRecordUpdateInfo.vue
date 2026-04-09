<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Button, Fieldset, Spin, Upload } from "@amix/components";
import { nextTick, useAttrs } from "vue";
import { cache } from "@amix/tools";
import RecordList from "../../../Mid/ESign/RecordList.vue";
import DragSign from "../../../Mid/ESign/DragSign/index.vue";
import ContractConfigList from "../../../Mid/Contract/Issue/ContractConfigList.vue";

import {
  useFmtOnlineSigning,
  fmtSignProgress,
  useFmtSignAsStatus,
  useFmtSignerName,
  useFmtSignerPhone,
  useFmtSignStatus,
} from "@/hooks/useEsignHook";

let _this = getCurrentInstance().proxy;
const state = reactive({
  id: "",
  infoReady: false,
  statusFlag: false,
  loading: false,
  signMethod: "",
  modifyFlag: false,
});
const props = defineProps({
  id: {
    type: String,
  },
  creditRecordIdNew: {
    type: String,
  },
  flag: {
    type: String,
  },
});
const attrs = useAttrs();
//客户类型改变
const custTypeChange = (value) => {
  let queryReason = _this.voInfo.getValue("queryReason");
  //法人客户
  if (value === 1) {
    _this.voInfo.setValueReadonly("authorizationType", true);
    _this.voInfo.setValue("authorizationType", "1");
    _this.voInfo.setValueReadonly("signMethod", false);
    if (props.flag !== "1") {
      _this.voInfo.setValue("authorizationExpirationDate", null);
    }

    _this.voInfo.setItemDict("queryReason", () => {
      return _this.dictItems.filter((item) =>
        ["preLoan", "associate", "guarantee"].contains(item.code)
      );
    });
    if (
      !queryReason ||
      ["financing", "guaranteeQualify", "creditReview", "headCreditReview"].contains(
        queryReason
      )
    ) {
      _this.voInfo.setValue("queryReason", "preLoan");
    }
    _this.voInfo.setItemDict("authorizationType", () => {
      return _this.authTypeDictItems.filter((item) =>
        ["1", "2", "3"].contains(item.code)
      );
    });
    // _this.voInfo.setValueReadonly('isAutoCreditQuery', false);
    //  _this.voInfo.setValue('isAutoCreditQuery',null)
  }
  //自然人客户
  if (value === 2) {
    _this.voInfo.setValueReadonly("signMethod", true);
    _this.voInfo.setValue("signMethod", "1");

    if (!_this.voInfo.getValue("authorizationType")) {
      _this.voInfo.setValue("authorizationType", "2,3");
    }

    _this.voInfo.setValueReadonly("authorizationType", false);

    _this.voInfo.setItemDict("queryReason", () => {
      //融资审批 担保资格审查 法人代表等 资信审查

      return _this.dictItems.filter((item) =>
        ["financing", "guaranteeQualify", "creditReview", "headCreditReview"].contains(
          item.code
        )
      );
    });

    if (!queryReason || ["preLoan", "associate", "guarantee"].contains(queryReason)) {
      _this.voInfo.setValue("queryReason", "creditReview");
    }
    // //自然人 是否自动发起字段 置灰默认为否
    // _this.voInfo.setValueReadonly('isAutoCreditQuery', true);
    // _this.voInfo.setValue('isAutoCreditQuery','N')
    _this.voInfo.setItemDict("authorizationType", () => {
      return _this.authTypeDictItems.filter((item) => ["2", "3"].contains(item.code));
    });
  }
};
//签约方式改变
const signMethodChange = (value) => {
  _this.voList.setData(
    _this.voList.getData().map((item) => {
      return { ...item, signMethod: value };
    })
  );
};
const formReadyInfo = (voInfo) => {
  _this.voInfo = voInfo;
  state.id = _this.voInfo.getValue("id");
  state.infoReady = true;
  const signMethod = _this.voInfo.getValue("signMethod");
  if (signMethod === "2") {
    _this.voInfo.setItemRequired("authorizationStartDate", true);
    _this.voInfo.setValueReadonly("authorizationStartDate", false);
  } else if (signMethod === "1") {
    _this.voInfo.setItemRequired("authorizationStartDate", false);
    _this.voInfo.setValueReadonly("authorizationStartDate", true);
  }

  managerNameVisible();
  initAutoCureditQuery();
  _this.voInfo.setItemOnChange("isAutoCreditQuery", (value) => {
    managerNameVisible();
  });

  if (props.flag !== "1") {
    voInfo.setItemSuffix("managerName", (value, item) => {
      return appendManageInput();
    });
    voInfo.setItemSuffix("custName", (value, item) => {
      return appendModalInput();
    });
  }
  _this.dictItems = toRaw(_this.voInfo.getDictItems("queryReason"));
  _this.authTypeDictItems = toRaw(_this.voInfo.getDictItems("authorizationType"));

  //客户类型改变
  custTypeChange(_this.voInfo.getValue("custType"));

  _this.voInfo.setItemOnChange("custType", (value) => {
    custTypeChange(value);

    //改变客户 查询原因改变
    queryReasonAutoQuery();
  });

  //签约方式改变
  //signMethodChange(_this.voInfo.getValue('signMethod'))
  _this.voInfo.setItemOnChange("signMethod", (value) => {
    //signMethodChange(value)
    const signMethod = state.signMethod;

    const valueType = _this.voInfo.getValue("authorizationType");
    // if(value==='2' ||(value==='1' && valueType!=='3')){
    //    _this.voInfo.setItemNotes('authorizationExpirationDate', null)
    //     _this.voInfo.setValueReadonly('authorizationExpirationDate', true);
    //     _this.voInfo.setValue('authorizationExpirationDate', null)

    //   }else{
    //     _this.voInfo.setItemNotes('authorizationExpirationDate',null)
    //     _this.voInfo.setValueReadonly('authorizationExpirationDate', false);

    //   }
    //   if(valueType.includes('1') ||valueType.includes('2')){
    //     //类型为企业或个人授权书 则展示到期日
    //     _this.voInfo.setValueReadonly('authorizationExpirationDate', true);
    //     _this.voInfo.setItemNotes('authorizationExpirationDate', null)

    //   }else{
    //     _this.voInfo.setItemRequired('authorizationExpirationDate', false);
    //     _this.voInfo.setItemNotes('authorizationExpirationDate', null)
    //   }
    const dataList = _this.voList.getData();
    if (dataList && dataList.length !== 0 && signMethod && signMethod !== value) {
      nextTick(() => {
        _this.voInfo.setValue("signMethod", signMethod);
      });
      _this.$Message.error("合同信息列表不为空，不能切换签署方式。");
      return;
    }
    // if(value==='1' && valueType.includes('3') &&props.flag!=="1"){
    //     _this.voInfo.setItemNotes('authorizationExpirationThreeDate', () => {
    //       return <a style={{
    //        display: 'flex',alignItems: 'center',height: '32px'
    //       }} onClick={() => setAuthorizationExpirationDate()} type='primary'>长期有效</a>;
    //     }, true);
    //   }
    if (value === "2") {
      _this.voInfo.setItemRequired("authorizationStartDate", true);
      _this.voInfo.setValueReadonly("authorizationStartDate", false);
    } else {
      //线上
      _this.voInfo.setItemRequired("authorizationStartDate", false);
      _this.voInfo.setValueReadonly("authorizationStartDate", true);
      nextTick(() => {
        _this.voInfo.validateItem("authorizationStartDate");
        _this.voInfo.setValue("authorizationStartDate", null);
      });
    }

    signMethodFlag();
    downLoadFlag();
  });
  initAuthorizationTypeStartDate();
  _this.voInfo.setItemOnChange("authorizationType", (type) => {
    const valueType = _this.voInfo.getValue("authorizationType");
    if (!valueType) {
      return;
    }
    //征信授权书变化
    const value = _this.voInfo.getValue("signMethod");
    if (valueType === "1" || !valueType.includes("3")) {
      //线下 或 线上企业 或线上个人 没有三方 不显示三方日期
      _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
      _this.voInfo.setItemNotes("authorizationExpirationDate", null);
      _this.voInfo.setItemVisible("authorizationExpirationThreeDate", false);
      _this.voInfo.setItemRequired("authorizationExpirationThreeDate", false);
    } else if (valueType.includes("3")) {
      //线上且个人(三方) 展示三方的到期日期 有三方也一定有个人
      _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
      _this.voInfo.setItemNotes("authorizationExpirationDate", null);
      _this.voInfo.setItemVisible("authorizationExpirationThreeDate", true);
      _this.voInfo.setValueReadonly("authorizationExpirationThreeDate", false);
      _this.voInfo.setItemNotes("authorizationExpirationThreeDate", null);
      _this.voInfo.setItemRequired("authorizationExpirationThreeDate", true);
    } else {
      _this.voInfo.setItemNotes("authorizationExpirationDate", null);
      _this.voInfo.setValueReadonly("authorizationExpirationDate", false);
      _this.voInfo.setItemNotes("authorizationExpirationThreeDate", null);
      _this.voInfo.setValueReadonly("authorizationExpirationThreeDate", false);
      _this.voInfo.setItemRequired("authorizationExpirationThreeDate", false);
    }
    if (valueType.includes("1") || valueType.includes("2")) {
      //类型为企业或个人授权书 则展示到期日
      _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
      _this.voInfo.setItemNotes("authorizationExpirationDate", null);
      _this.voInfo.setItemVisible("authorizationExpirationDate", true);
    } else {
      _this.voInfo.setItemVisible("authorizationExpirationDate", false);
      _this.voInfo.setItemNotes("authorizationExpirationDate", null);
    }
    if (valueType === "3") {
      //如果只选三方 则不展示自动发起
      _this.voInfo.setItemVisible("isAutoCreditQuery", false);
      _this.voInfo.setItemRequired("isAutoCreditQuery", false);
      _this.voInfo.setValue("isAutoCreditQuery", null);

      _this.voInfo.setItemVisible("managerName", false);
      _this.voInfo.setItemRequired("managerName", false);
      _this.voInfo.setValue("managerName", null);
    } else {
      _this.voInfo.setItemVisible("isAutoCreditQuery", true);
      _this.voInfo.setItemRequired("isAutoCreditQuery", true);
      managerNameVisible();
    }
    if (valueType.includes("3") && props.flag !== "1") {
      _this.voInfo.setItemNotes(
        "authorizationExpirationThreeDate",
        () => {
          return (
            <a
              style={{
                display: "flex",
                alignItems: "center",
                height: "32px",
              }}
              onClick={() => setAuthorizationExpirationDate()}
              type="primary"
            >
              长期有效
            </a>
          );
        },
        true
      );
    }
  });

  _this.voInfo.setItemBottomTip(
    "queryReason",
    "请正确选择征信查询原因，避免引发客户异议"
  );
};

const initAutoCureditQuery = () => {
  const authorizationType = _this.voInfo.getValue("authorizationType");
  if (authorizationType === "3") {
    //如果只选三方 则不展示自动发起
    _this.voInfo.setItemVisible("isAutoCreditQuery", false);
    _this.voInfo.setItemRequired("isAutoCreditQuery", false);
    _this.voInfo.setValue("isAutoCreditQuery", null);

    _this.voInfo.setItemVisible("managerName", false);
    _this.voInfo.setItemRequired("managerName", false);
    _this.voInfo.setValue("managerName", null);
  } else {
    _this.voInfo.setItemVisible("isAutoCreditQuery", true);
    _this.voInfo.setItemRequired("isAutoCreditQuery", true);
    managerNameVisible();
  }
};

const formReady = (voList) => {
  _this.voList = voList;

  if (props.flag !== "1") {
    _this.voList.addButton([
      {
        type: "primary",
        icon: "Icon-Btn-Add-2",
        name: "生成合同",
        onClick: updatePublicNoticeStatus,
        disabled: disabledFuc,
      },
      {
        name: "签约撤销",
        type: "primary",
        selectBind: true,
        onClick: signRevocation,
        show: signMethodFlag,
      },
      {
        name: "下载",
        type: "primary",
        selectBind: true,
        onClick: downLoadFiles,
        show: downLoadFlag,
      },
      {
        type: "primary",
        name: langData.base.appframe.configuration.delete,
        selectBind: true,
        onClick: deleteSelectedRows,
      },
      {
        name: "修改签约人",
        selectBind: true,
        onClick: handleModifyContractor,
        disabled: modifySignFlag,
      },
    ]);
  } else {
    _this.voList.addButton([
      {
        name: "下载",
        type: "primary",
        selectBind: true,
        onClick: downLoadFiles,
        show: downLoadFlag,
      },
    ]);
  }
  signMethodShow();
    
  _this.voList.setColumnTemplate("oldFileName", (text, record, i) => {
    console.log("record.claimant" + record.claimant);
   
    if (record.claimant === null || record.claimant === "") {
      return;
    }
    return <a onClick={() => oldFileNameOpen(text, record, i)}>{text}</a>;
  });
  //操作列固定
  _this.voList.setColFixed("operation", "right");
  state.signMethod = _this.voInfo.getValue("signMethod");
};
//修改签约人
const handleModifyContractor = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows[0].signMethod === "2") {
    //线下
    _this.$Message.error("线下授权书不能修改签约人");
  } else {
    const selectedRow = _this.voList.getSelectedRow();
    _this.voList
      .invoke("updateSignerCheck", selectedRow)
      .then(() => {
        _this.$openModal(
          <ContractConfigList
            contractDocumentId={rows[0].contractDocumentId}
            type={"edit"}
            context={"mid"}
            flushSameSignerInfo={true}
          ></ContractConfigList>,
          {
            title: "修改签约人",
            width: "80%",
            defaultButton: true,
            onOk(modal, component, button) {
              modal.close();
              _this.voList.refresh();
            },
          }
        );
      })
      .catch((e) => {
        _this.$Message.error(e.message);
      });
  }
};
const initAuthorizationTypeStartDate = () => {
  const valueType = _this.voInfo.getValue("authorizationType");
  const value = _this.voInfo.getValue("signMethod");
  if (value === "2" || (value === "1" && !valueType.includes("3"))) {
    //线下  线上且企业 或线上个人 没有三方 则不显示三方日期
    _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
    _this.voInfo.setItemNotes("authorizationExpirationDate", null);
    _this.voInfo.setItemVisible("authorizationExpirationThreeDate", false);
    _this.voInfo.setItemRequired("authorizationExpirationThreeDate", false);
  } else if (value === "1" && valueType.includes("3")) {
    //线上且个人(三方) 展示三方的到期日期 有三方
    _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
    _this.voInfo.setItemNotes("authorizationExpirationDate", null);
    _this.voInfo.setItemVisible("authorizationExpirationThreeDate", true);
    _this.voInfo.setValueReadonly("authorizationExpirationThreeDate", true);
    _this.voInfo.setItemNotes("authorizationExpirationThreeDate", null);
    _this.voInfo.setItemRequired("authorizationExpirationThreeDate", true);
  } else {
    //线上且个人
    _this.voInfo.setItemNotes("authorizationExpirationDate", null);
    _this.voInfo.setValueReadonly("authorizationExpirationDate", false);
    _this.voInfo.setItemNotes("authorizationExpirationThreeDate", null);
    _this.voInfo.setValueReadonly("authorizationExpirationThreeDate", false);
    _this.voInfo.setItemRequired("authorizationExpirationThreeDate", false);
  }

  if (valueType?.includes("1") || valueType?.includes("2")) {
    //类型为企业或个人授权书 则展示到期日
    _this.voInfo.setValueReadonly("authorizationExpirationDate", true);
    _this.voInfo.setItemNotes("authorizationExpirationDate", null);
    _this.voInfo.setItemVisible("authorizationExpirationDate", true);
  } else {
    _this.voInfo.setItemVisible("authorizationExpirationDate", false);
    _this.voInfo.setItemNotes("authorizationExpirationDate", null);
  }
  if (value === "1" && valueType.includes("3") && props.flag !== "1") {
    //线上 且 个人（第三方）
    _this.voInfo.setItemNotes(
      "authorizationExpirationThreeDate",
      () => {
        return (
          <a
            style={{
              display: "flex",
              alignItems: "center",
              height: "32px",
            }}
            onClick={() => setAuthorizationExpirationDate()}
            type="primary"
          >
            长期有效
          </a>
        );
      },
      true
    );
  }
};
const disabledFuc = () => {
  return state.statusFlag;
};
const oldFileNameOpen = (text, record, i) => {
  _this.$previewDocument({ fileId: record.oldFileUrl, fileName: record.oldFileName });
};
const dataReadyInfo = (voInfo) => {};

const dataReady = (voList) => {
  _this.voList = voList;
  if (!_this.voList.getData()) {
    state.statusFlag = false;
    state.modifyFlag = false;
  } else {
    _this.voList.getData().map((item) => {
      if (item.signStatus === "5" || item.signStatus === "6" || item.signStatus === "7") {
        state.statusFlag = true;
        state.modifyFlag = true;
      } else {
        state.statusFlag = false;
        state.modifyFlag = false;
      }
    });
  }

  _this.voList.setColumnTemplate("operation", (text, record, i) => {

 if (record.claimant === null || record.claimant === "") {
      return (
      <div>
        <span >预览签章</span>
        <br />
        {record.signMethod === "1" ? (
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
        ) : null}
      </div>
    );
    }
    return (
      <div>
        <a onClick={() => previewEsignPosition(record)}>预览签章</a>
        <br />
        {record.signMethod === "1" ? (
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
        ) : null}
      </div>
    );
  });
  //签署方概览
  _this.voList.setColumnTemplate("overviewSigningSubjects", (text, record, i) => {
    let vhtml = useFmtSignAsStatus(record.overviewSigningSubjects, "Y");
    return h("div", { class: "signAs", innerHTML: vhtml });
  });

  //签约人
  _this.voList.setColumnTemplate("signatory", (text, record, i) => {
    let vhtml = useFmtSignerName(record.signatory, "Y");
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签约人手机号
  _this.voList.setColumnTemplate("signatoryPhone", (text, record, i) => {
    let vhtml = useFmtSignerPhone(record.signatoryPhone, "Y", null, "N"); //Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
};

//预览签章
const previewEsignPosition = (record) => {
  if (record.signMethod === "2") {
    //线下
    _this.$Message.error("线下授权书不能预览签章");
  } else {
    const fileNameSplit = record.fileName?.split(".") || [];
    const fileType =
      fileNameSplit.length > 0 ? fileNameSplit[fileNameSplit.length - 1] : null;
    const pdfUrl = _this.$rest.getRequestURL(
      `/contractIssue/showFile/${record.fileUrl}/${fileType}`,
      false,
      "mid"
    );

    const info = {
      pdfUrl: pdfUrl,
      contractDocumentId: record.contractDocumentId, //合同ID
      baseFileId: record.lastBaseFileId, //文件baseFileID
      context: "mid",
      isView: true, //预览
      custUpload: "N",
      noMenu: true,
    };
    const paramStr = btoa(encodeURIComponent(JSON.stringify(info)));
    window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
  }
};
//操作记录
const handleShowRecord = (record) => {
  _this.$openModal(<RecordList />, {
    contractDocumentId: record.contractDocumentId,
    title: "操作记录",
    width: "88%",
    defaultButton: false,
  });
};
const setAuthorizationExpirationDate = () => {
  _this.voInfo.setValue("authorizationExpirationThreeDate", "2099-12-31");
};
const managerNameVisible = () => {
  //登录人是业务支持岗 且自动发起为 '是' 则展示项目经理
  const roles = _this.$cache.getUser().roles;
  let flag = false;
  if (roles) {
    roles.forEach(function (item, index, array) {
      if (item.code === "R0205") flag = true;
    });
  }
  //且自动发起为是
  const isAutoCreditQuery = _this.voInfo.getValue("isAutoCreditQuery");
  //如果只读状态，且managerName不为空 则能看到
  const managerReadOnly = props.flag === "1" && _this.voInfo.getValue("managerName");
  const visibleFlag = flag && isAutoCreditQuery === "Y";
  _this.voInfo.setItemVisible("managerName", visibleFlag || managerReadOnly);
  _this.voInfo.setItemRequired("managerName", visibleFlag);
  //自动发起且为企业授权书
  // const authorizationType=_this.voInfo.getValue('authorizationType');
  _this.voInfo.setItemVisible("queryReason", isAutoCreditQuery === "Y");
  _this.voInfo.setItemRequired("queryReason", isAutoCreditQuery === "Y");
  if (isAutoCreditQuery === "Y") {
    if (
      _this.voInfo.getValue("custType") === 2 &&
      !_this.voInfo.getValue("queryReason")
    ) {
      _this.voInfo.setDefaultValue("queryReason", "creditReview");
    }
    if (
      _this.voInfo.getValue("custType") === 1 &&
      !_this.voInfo.getValue("queryReason")
    ) {
      _this.voInfo.setValue("queryReason", "preLoan");
    }
  } else {
    _this.voInfo.setValue("queryReason", null);
  }
};

const queryReasonAutoQuery = () => {
  const isAutoCreditQuery = _this.voInfo.getValue("isAutoCreditQuery");
  //自动发起且为企业授权书
  // const authorizationType=_this.voInfo.getValue('authorizationType');
  _this.voInfo.setItemVisible("queryReason", isAutoCreditQuery === "Y");
  _this.voInfo.setItemRequired("queryReason", isAutoCreditQuery === "Y");
  if (isAutoCreditQuery === "Y") {
    if (
      _this.voInfo.getValue("custType") === 2 &&
      !_this.voInfo.getValue("queryReason")
    ) {
      _this.voInfo.setValue("queryReason", "creditReview");
    }
    if (
      _this.voInfo.getValue("custType") === 1 &&
      !_this.voInfo.getValue("queryReason")
    ) {
      _this.voInfo.setValue("queryReason", "preLoan");
    }
  } else {
    _this.voInfo.setValue("queryReason", null);
  }
};

const signMethodFlag = () => {
  const signMethod = _this.voInfo.getValue("signMethod");
  const dataList = _this.voList.getData();
  if ("2" === signMethod) {
    return false;
  } else {
    if (dataList.length > 0) {
      return true;
    } else {
      return false;
    }
  }
};
const downLoadFlag = () => {
  const signMethod = _this.voInfo.getValue("signMethod");
  if ("2" === signMethod) {
    return true;
  } else {
    return false;
  }
};
const modifySignFlag = () => {
  const signMethod = _this.voInfo.getValue("signMethod");
  if ("2" === signMethod) {
    return state.modifyFlag;
  } else {
    return false;
  }
};
const appendManageInput = () => {
  return (
    <DataTablePicker
      dataFormId="customer-ManagerList"
      pageSize={10}
      title="请选择项目经理"
      onOk={(e, row) => {
        row &&
          _this.voInfo.setData({
            managerId: row.id,
            managerName: row.name,
          });
      }}
      contextPath={"config"}
    />
  );
};
const appendModalInput = () => {
  return (
    <DataTablePicker
      dataFormId="customer-CustInfoSelectedCreditList"
      showPagination={false}
      contextPath={"cust"}
      pageSize={999}
      title="请选择客户"
      onOk={(e, row) => {
        _this.voInfo.setData({
          idType: row.idType,
          idNo: row.idNo,
          custName: row.custName,
          custId: row.custId,
          custType: row.custType,
          recordStatus: "1",
          authorizationType: null,
        });
      }}
    />
  );
};

const deleteSelectedRows = () => {
  const selectedRow = _this.voList.getSelectedRow();
  _this.voList
    .invoke("initDeleteCheck", selectedRow)
    .then(() => {
      _this.$Modal.confirm({
        title: "删除确认",
        content: "请确认是否删除该记录？",
        onOk: () => {
          _this.voList.deleteRow(selectedRow);
          _this.voList.refresh();
        },
      });
    })
    .catch((e) => {
      _this.$Message.error(e.message);
    });
};

const signRevocation = () => {
  const dataList = _this.voList.getData();
  _this.voList
    .invoke("initSignRevocation", { data: dataList })
    .then(() => {
      _this.$Modal.confirm({
        title: "签约撤销提示",
        content: "请确认是否撤销已选中客户项下合同所属批次内全部合同文件？",
        onOk: () => {
          _this.voList
            .invoke("recordStatusEffective", { data: dataList })
            .then(() => {
              _this.$Message.success("签约撤销成功");
              _this.voList.refresh();
            })
            .catch((e) => {
              _this.$Message.error(e.message);
            });
        },
        onCancel: () => {},
      });
    })
    .catch((e) => {
      _this.$Message.error(e.message);
    });
};
const downLoadFiles = () => {
  const dataList = _this.voList.getSelectedRow();
  if (!dataList) {
    _this.$Message.info("请选择一条");
    return;
  }
  if (!dataList.oldFileUrl) {
    _this.$Message.info("没有上传此授权文件");
  } else {
    _this.$rest.download(
      `/file/opr/downloadFileByFileId/${dataList.oldFileUrl}`,
      "get",
      undefined,
      undefined,
      undefined,
      "config"
    );
  }
};
//阅览展示
const showFile = (record) => {
  _this.$previewDocument({ fileId: record.fileUrl, fileName: record.fileName });

  // const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileUrl}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
};
const signMethodShow = (uploadfileName, fileInfo) => {
  //线下 最新文件
  if (props.flag !== "1") {
    _this.voList.setColumnTemplate("fileName", (text, record, index) => {
      const value = _this.voInfo.getValue("signMethod");
      console.log(_this.voInfo.getValue("id"), record.fileName);
      if (value === "2" && !record.fileName && !(fileInfo?.id === record?.id)) {
        return (
          <Upload
            disabled={props.flag === "1"}
            showProgress={false}
            action={`/file/opr/uploadFile/${record.id}/cust/${null}`}
            onChange={(fileStatus, file) => uploadFile(fileStatus, file, record)}
            contextPath={"config"}
            name={"上传"}
            classType={"link"}
            customDocumentSuffix={[".pdf"]}
          />
        );
      } else {
        return (
          <div style={{ display: "flex" }}>
            <a
              onClick={() => {
                showFile(record);
              }}
            >
              {record.fileName || (fileInfo?.id === record.id && uploadfileName)}
            </a>
            {(record.fileName || (fileInfo?.id === record.id && uploadfileName)) &&
            props.flag !== "1" &&
            value === "2" ? (
              <>
                {" "}
                &nbsp;<Icon
                  onClick={() => deleteFile(record)}
                  type={"gy-delete"}
                ></Icon>{" "}
              </>
            ) : null}
          </div>
        );
      }
    });
  } else {
    _this.voList.setColumnTemplate("fileName", (text, record, index) => {
      if (record.claimant === null || record.claimant === "") {
      return;
    }
      return (
        <div style={{ display: "flex" }}>
          <a
            onClick={() => {
              showFile(record);
            }}
          >
            {record.fileName || (fileInfo?.id === record.id && uploadfileName)}
          </a>
          {(record.fileName || (fileInfo?.id === record.id && uploadfileName)) &&
          props.flag !== "1" &&
          value === "2" ? (
            <>
              {" "}
              &nbsp;<Icon
                onClick={() => deleteFile(record)}
                type={"gy-delete"}
              ></Icon>{" "}
            </>
          ) : null}
        </div>
      );
    });
  }
};
const deleteFile = (data) => {
  _this.voList
    .invoke("deleteFile", { fileData: data })
    .then(async () => {
      await _this.voList.refresh();
      signMethodShow();
    })
    .catch((e) => {
      _this.$Message.error(e.message);
    });
};
const uploadFile = (fileStatus, file, record) => {
  if (fileStatus === "uploading") {
  }
  if (fileStatus === "done") {
    _this.$closeLoading();

    signMethodShow(file.name, record);
    const data = _this.voList.getData().map((item) => {
      if (item.id === record.id) {
        return {
          ...item,
          fileName: file.name,
          fileId: file.response.data,
        };
      }
      return item;
    });
    //再次保存列表信息
    _this.voList.saveData(data).then(() => {
      _this.voList.refresh();
    });
    _this.$Message.info(langData.base.appframe.configuration.uploadSuccessful);
  } else if (fileStatus === "uploading") {
    console.log("uploading");
    _this.$openLoading("上传中");
  } else {
    _this.$closeLoading();

    _this.$Message.info(langData.base.appframe.configuration.uploadFailed);
  }
};
const handlePlusClick = () => {
  console.log(attrs);
  _this.$flexTabs.close(attrs.param.__id);
};

const saveAll = () => {
  return new Promise(async (resolve, reject) => {
    try {
      let dataInfo = await _this.voInfo.saveData();

      state.id = dataInfo.id;
      // let data=_this.voList.getData().map((item)=>{
      //   return {
      //     ...item,
      //     creditRecordId: dataInfo.id
      //   }
      // });
      //await _this.voList.saveData(data);
      // await _this.voInfo.refresh()
      // await _this.voList.refresh()
      resolve(dataInfo);
    } catch (e) {
      _this.$Modal.error({
        title: "保存失败",
        content: langData.base.app.investcontract.saveFailed,
      });
      reject(e);
    }
  });
};
//提交
const submitSign = () => {
  return new Promise(async (resolve, reject) => {
    const loanData = _this.voInfo.getData();
    const signMethod = _this.voInfo.getValue("signMethod");
    const signMethodCon = _this.voList.getData()[0]?.signMethod;

    if (signMethodCon && signMethod !== signMethodCon) {
      await _this.$Modal.error({
        title: "提交失败",
        content: "征信授权客户和合同签约主体客户不一致或签约方式不一致，请核验。",
      });
      return;
    }
    await _this.voInfo
      .invoke("checkCustRecordInfo", { loanData: loanData })
      .then(() => {
        _this.voInfo
          .invoke("reSignedConfirm", { loanData: loanData })
          .then(() => {
            const value = _this.voInfo.getValue("signMethod");
            if (value === "2") {
              //线下
              _this.$Modal.confirm({
                title: "请确认",
                content:
                  "请确认本次征信授权时间和最新文件中的附件为客户签署授权的有效文件？",
                onOk: () => {
                  submitInfo();
                },
              });
            } else {
              submitInfo();
            }
          })
          .catch((e) => {
            _this.$Modal.confirm({
              title: "确认操作",
              content: "该客户存在有效期内的征信授权，请确认是否需重复签署？",
              onOk: () => {
                const value = _this.voInfo.getValue("signMethod");
                if (value === "2") {
                  //线下
                  _this.$Modal.confirm({
                    title: "请确认",
                    content:
                      "请确认本次征信授权时间和最新文件中的附件为客户签署授权的有效文件？",
                    onOk: () => {
                      submitInfo();
                    },
                  });
                } else {
                  submitInfo();
                }
              },
            });
          });
      })
      .catch((e) => {
        _this.$Modal.error({
          title: "提交失败",
          content: e.message,
        });
      });
  });
};

const submitInfo = () => {
  state.loading = true;
  saveAll().then((data) => {
    _this.voInfo
      .invoke("submit", data)
      .then((result) => {
        if (result.flag) {
          // _this.voInfo.refresh()
          // _this.voList.refresh()
          state.loading = false;
          _this.$flexTabs.refresh(attrs.preId);
          _this.$flexTabs.close(attrs.param.__id);
        } else {
          state.loading = false;
          _this.voList.refresh();
          _this.$Modal.error({
            title: "推送失败",
            content: result.msg,
          });
        }
      })
      .catch((e) => {
        //_this.voList.refresh()
        state.loading = false;
        _this.$Modal.error({
          title: "提交失败",
          content: e.message,
        });
      });
  });
};
const updatePublicNoticeStatus = () => {
  _this.$openLoading();
  const loanData = _this.voInfo.getData();
  const dataList = _this.voList.getData();
  _this.voInfo
    .invoke("checkCustRecordCreateInfo", { loanData: loanData })
    .then(() => {
      _this.voInfo
        .saveData()
        .then(async (values) => {
          console.log(values);
          await _this.voInfo.setData(values);

          state.id = values.id;
          await _this.voInfo
            .invoke("createContact", { loanData: values, dataList: dataList })
            .then(async (data) => {
              _this.$closeLoading();
              signMethodShow();
              _this.voList.refresh();
              state.signMethod = _this.voInfo.getValue("signMethod");
            })
            .catch((error) => {
              _this.$closeLoading();
              _this.$Modal.error({
                title: "生成失败",
                content: error.message,
              });
            });
        })
        .catch((e) => {
          _this.$closeLoading();
          //_this.$Message.error(e.message)
        });
    })
    .catch((e) => {
      _this.$closeLoading();
      _this.$Message.error(e.message);
    });
};

const render = () => {
  return (
    <div class="miniprogram-MiniprogramCreditAuthorUpdateSignInfo">
      <Spin spinning={state.loading} tip={"提交中，请稍后..."}>
        <TopFixed
          button={
            props.flag !== "1" && (
              <>
                <Button
                  onClick={submitSign}
                  type="primary"
                  icon="Icon-Table-Details-Nomal"
                  size="default"
                >
                  提交
                </Button>
                <Button
                  size="default"
                  onClick={handlePlusClick}
                  style={{ marginLeft: "10px" }}
                >
                  取消
                </Button>
              </>
            )
          }
        >
          <DetailInfo
            dataFormId="miniprogram-MiniprogramCreditAuthorUpdateSignInfo"
            formReady={formReadyInfo}
            dataReady={dataReadyInfo}
            params={{
              creditRecordIdNew: props.creditRecordIdNew,
            }}
            reading={props.flag === "1"}
            contextPath={"cust"}
          />
          <Fieldset legend="合同信息">
            <div class="miniprogramMiniprogramCreditContactUpdateSignList">
              {props.flag !== "1" && (
                <div>
                  <span class="infoMsg">
                    <Icon
                      type="Icon-Message-Info-2-Medium2"
                      style={{ fontSize: "16px", color: "#0F56D5" }}
                    ></Icon>
                    <span class="desc">1.请先填写上述基本信息;</span>
                    <span class="desc">2.再点击“生成合同"按钮</span>
                  </span>
                </div>
              )}

              {state.infoReady && (
                <DataTable
                  dataFormId="miniprogram-MiniprogramCreditContactUpdateSignList"
                  formReady={formReady}
                  dataReady={dataReady}
                  params={{
                    recordId: state.id,
                  }}
                  pageSize={20}
                  contextPath={"cust"}
                />
              )}
            </div>
          </Fieldset>
        </TopFixed>
      </Spin>
    </div>
  );
};
</script>

<style lang="less">
@import url(../../../../src/style/esign.less);
// .customer-CreditAuthorUpdateSignInfo{
//   .ant-spin-container{
//     // height: auto !important;
//   }
// }

.pnlCustomerCreditContactUpdateSignList {
  .infoMsg {
    background: #bae0ff;
    padding: 9px 12px;
    color: rgba(0, 0, 0, 0.88);
    font-size: 13px;
    display: flex;
    border-radius: 8px;
    align-items: center;

    .desc {
      padding-left: 8px;
    }
  }
}
</style>
