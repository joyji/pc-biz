<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { reactive } from "vue";

const props = defineProps(["param", "readOnly"]);

const _this = getCurrentInstance().proxy;

const state = reactive({ contractId: "" });

const payAnotherContractFormReady = (voinfo) => {
  _this.payAnotherContractVoinfo = voinfo;
  _this.payAnotherContractVoinfo.setItemSuffix("contractNo", () => {
    if (!props.readOnly) {
      return (
        <DataTablePicker
          dataFormId="fund-PayAnotherSelectContractList"
          pageSize={10}
          title={"选择合同"}
          contextPath="after"
          onOk={(e, row) => {
            if (row) {
              _this.payAnotherContractVoinfo.setData({
                contractId: row.contractId,
                contractNo: row.contractNo,
                repaymentCustName: row.repaymentCustName,
                bizForm: row.bizForm,
                bizType: row.bizType,
                projAmt: row.projAmt,
                pmName: row.pmName,
                assetsManagerName: row.assetsManagerName,
                orgName: row.orgName,
              });
              state.contractId = row.contractId;
            }
          }}
        />
      );
    }
  });
};

const payAnotherContractDataReady = (voinfo) => {
  _this.payAnotherContractVoinfo = voinfo;
  state.contractId = _this.payAnotherContractVoinfo.getValue("contractId");
}

const payAnotherFormReady = (voinfo) => {
  _this.payAnotherVoinfo = voinfo;
};

const voListFormReady = (volist) => {
  _this.volist = volist;
  if (!props.readOnly) {
    _this.volist.addButton([
      {
        name: "生成函件",
        type: "primary",
        onClick: generateLetterDocument,
      },
    ]);
  }
  _this.volist.setColumnTemplate("operation", (text, row, i) => {
    return (
      <div style={{ display: 'flex' }}>
        <a onClick={() => downloadFile(row)}>{"下载"}</a>
        {!props.readOnly && <div>&nbsp;&nbsp;|&nbsp;&nbsp;<a onClick={() => deleteFile(row)}>{"删除"}</a></div>}
      </div>
    );
  });
};

/** 生成函件 */
const generateLetterDocument = () => {
  const datas = _this.volist.getData();
  if (datas && datas.length > 0) {
    _this.$Message.error("您已经生成款项代付说明函，无需重复生成！");
    return;
  }

  contractInfoSave().then(() => {
    payAnotherInfoSave().then(() => {
      _this.$rest.post(`/fund/payAnother/generateLetterDocument`, { payId: props.param.payId }, null, 'after').then((value) => {
        if (value && value.code === "00000000") {
          _this.$Message.success("生成代付说明函成功！");
          _this.volist.refresh();
        }
      }).catch((error) => {
        _this.$Message.error(error.message || "生成代付说明函失败");
      });
    }).catch(error => {
      _this.$Message.error(error.message || "保存失败！");
    })
  }).catch(error => {
    _this.$Message.error(error.message || "保存失败！");
  })
}
/** 下载代付说明函 */
const downloadFile = (row) => {
  if (!row.fileId) {
    _this.$Message.error("代付说明函文件编号为空！");
    return;
  }

  if (!row.fileName) {
    _this.$Message.error("代付说明函文件名称为空！");
    return;
  }

  _this.$rest.download(`/fund/payAnother/downloadByPayId/${row.payId}`, "post", {}, undefined, 'default', 'after');
}
/** 删除代付说明函 */
const deleteFile = (row) => {
  _this.$rest.post(`/fund/payAnother/deleteFile`, { payId: row.payId }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("删除代付说明函成功！");
      _this.volist.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "删除代付说明函失败！");
  });
}

const contractInfoSave = () => {
  return _this.payAnotherContractVoinfo.invoke('saveInfo', { ..._this.payAnotherContractVoinfo.getData() });
};

const contractInfoSaveWithoutValidate = () => {
  return _this.payAnotherContractVoinfo.invoke('saveInfoWithoutValidate', { ..._this.payAnotherContractVoinfo.getData() })
};

const payAnotherInfoSave = () => {
  return new Promise((resolve, reject) => {
    _this.payAnotherVoinfo.validate((error) => {
      if (!error) {
        _this.payAnotherVoinfo.invoke('saveInfo', { ..._this.payAnotherVoinfo.getData() }).then((res) => {
          resolve && resolve(res);
        }).catch((e) => {
          reject && reject(e);
        });
      } else {
        reject && reject(error);
      }
    });
  });
};

const payAnotherInfoSaveWithoutValidate = () => {
  return _this.payAnotherVoinfo.invoke('saveInfoWithoutValidate', { ..._this.payAnotherVoinfo.getData() })
};

const hasLetterDocument = () => {
  const datas = _this.volist.getData();
  if (datas && datas.length > 0) {
    return true;
  } else {
    return false;
  }
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"合同信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-PayAnotherContractInfo"
          params={{
            payId: props.param.payId,
          }}
          formReady={payAnotherContractFormReady}
          dataReady={payAnotherContractDataReady}
          reading={props.readOnly}
          contextPath={"after"}
          saveMessageEnable={false}
        />
      </Fieldset>
      <Fieldset legend={"租金代付信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-PayAnotherInfo"
          params={{
            payId: props.param.payId,
          }}
          formReady={payAnotherFormReady}
          reading={props.readOnly}
          contextPath={"after"}
          saveMessageEnable={false}
        />
      </Fieldset>
      <Fieldset legend={"代付说明函"} showArrow={true}>
        <DataTable
          dataFormId="fund-PayAnotherExplanationLetterList"
          params={{
            payId: props.param.payId
          }}
          formReady={voListFormReady}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"租金回笼情况"} showArrow={true}>
        {state.contractId &&
          <DataTable
            dataFormId="fund-PayAnotherCapitalScheduleList"
            params={{
              contractId: state.contractId,
            }}
            contextPath={"after"}
          />}
      </Fieldset>
    </div>
  );
};
defineExpose({
  contractInfoSave,
  contractInfoSaveWithoutValidate,
  payAnotherInfoSave,
  payAnotherInfoSaveWithoutValidate,
  hasLetterDocument
});
</script>
