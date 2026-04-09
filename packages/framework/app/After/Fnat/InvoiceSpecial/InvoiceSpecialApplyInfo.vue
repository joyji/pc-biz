<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { reactive } from "vue";
import InvoiceSpecialRentSummary from './InvoiceSpecialRentSummary.vue';
import InvoiceSpecialScheduleSummary from './InvoiceSpecialScheduleSummary.vue';


const props = defineProps(["param", "readOnly"]);

const _this = getCurrentInstance().proxy;

const state = reactive({ pmId: "" });

const contractInfoDataReady = (voinfo) => {
  _this.contractInfoVoinfo = voinfo;
  state.pmId = _this.contractInfoVoinfo.getValue("pmId");
}

const rentInvoiceSumFormReady = (voinfo) => {
  _this.rentInvoiceSumVoinfo = voinfo;
  _this.rentInvoiceSumVoinfo.setItemVisible("scheduleAmt", false);
  _this.rentInvoiceSumVoinfo.setItemVisible("scheduleInvoiceAmt", false);
  _this.rentInvoiceSumVoinfo.setItemVisible("scheduleInvoiceBalance", false);
};

const scheduleInvoiceSumFormReady = (voinfo) => {
  _this.scheduleInvoiceSumVoinfo = voinfo;
  _this.scheduleInvoiceSumVoinfo.setItemVisible("rentAmt", false);
  _this.scheduleInvoiceSumVoinfo.setItemVisible("rentInvoiceAmt", false);
  _this.scheduleInvoiceSumVoinfo.setItemVisible("rentInvoiceBalance", false);
};

const rentTobeFormReady = (voList) => {
  _this.rentTobeVoList = voList;
  if (!props.readOnly) {
    _this.rentTobeVoList.addButton([
      {
        name: "新增",
        type: "primary",
        onClick: addRentInvoice
      },
      {
        name: "修改",
        type: "primary",
        selectBind: true,
        onClick: editRentInvoice
      },
      {
        name: "删除",
        type: "primary",
        selectBind: true,
        onClick: deleteRentInvoice
      }
    ]);
  }
};
/** 新增租金开票计划 */
const addRentInvoice = () => {
  _this.$openModal(
    <InvoiceSpecialRentSummary
      contractId={props.param.contractId}
      detailId={"default"}
      applyId={props.param.applyId}
      pmId={state.pmId}
    />,
    {
      defaultButton: true,
      title: "租金类开票新增",
      onOk: (modal, component, btn) => {
        component.saveData().then((res) => {
          _this.rentTobeVoList.refresh();
          modal.close();
        }).catch((e) => {
          _this.$Message.error(e.message);
          btn.setLoading(false);
        });
      },
    });
}
/** 修改租金开票计划 */
const editRentInvoice = () => {
  const row = _this.rentTobeVoList.getSelectedRow();
  _this.$openModal(
    <InvoiceSpecialRentSummary
      contractId={props.param.contractId}
      detailId={row.detailId}
      applyId={props.param.applyId}
      pmId={state.pmId}
    />,
    {
      defaultButton: true,
      title: "租金类开票修改",
      onOk: (modal, component, btn) => {
        component.saveData().then((res) => {
          _this.rentTobeVoList.refresh();
          modal.close();
        }).catch((e) => {
          _this.$Message.error(e.message);
          btn.setLoading(false);
        });
      },
    });
}
/** 删除租金开票计划 */
const deleteRentInvoice = () => {
  const row = _this.rentTobeVoList.getSelectedRow();
  _this.$rest.post(`/fnat/invoiceSpecial/deleteSpecialInvoice`, { detailId: row.detailId }, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      _this.$Message.success("删除成功！");
      _this.rentTobeVoList.refresh();
    } else {
      _this.$Message.error(value.message);
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}

const scheduleTobeFormReady = (voList) => {
  _this.scheduleTobeVoList = voList;
  console.log(props);
  if (!props.readOnly) {
    _this.scheduleTobeVoList.addButton([
      {
        name: "新增",
        type: "primary",
        onClick: addScheduleInvoice
      },
      {
        name: "修改",
        type: "primary",
        selectBind: true,
        onClick: editScheduleInvoice
      },
      {
        name: "删除",
        type: "primary",
        selectBind: true,
        onClick: deleteScheduleInvoice
      }
    ]);
  }
};

/** 新增资金开票计划 */
const addScheduleInvoice = () => {
  _this.$openModal(
    <InvoiceSpecialScheduleSummary
      contractId={props.param.contractId}
      detailId={"default"}
      applyId={props.param.applyId}
      pmId={state.pmId}
    />,
    {
      defaultButton: true,
      title: "费用类开票新增",
      onOk: (modal, component, btn) => {
        component.saveData().then((res) => {
          _this.scheduleTobeVoList.refresh();
          modal.close();
        }).catch((e) => {
          _this.$Message.error(e.message);
          btn.setLoading(false);
        });
      },
    });
}

/** 修改资金开票计划 */
const editScheduleInvoice = () => {
  const row = _this.scheduleTobeVoList.getSelectedRow();
  _this.$openModal(
    <InvoiceSpecialScheduleSummary
      contractId={props.param.contractId}
      detailId={row.detailId}
      applyId={props.param.applyId}
      pmId={state.pmId}
    />,
    {
      defaultButton: true,
      title: "费用类开票修改",
      onOk: (modal, component, btn) => {
        component.saveData().then((res) => {
          _this.scheduleTobeVoList.refresh();
          modal.close();
        }).catch((e) => {
          _this.$Message.error(e.message);
          btn.setLoading(false);
        });
      },
    });
}

/** 删除资金开票计划 */
const deleteScheduleInvoice = () => {
  const row = _this.scheduleTobeVoList.getSelectedRow();
  _this.$rest.post(`/fnat/invoiceSpecial/deleteSpecialInvoice`, { detailId: row.detailId }, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      _this.$Message.success("删除成功！");
      _this.scheduleTobeVoList.refresh();
    } else {
      _this.$Message.error(value.message);
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}

/** 提交前校验 */
const checkCommit = () => {
  const rentIsChange = _this.rentTobeVoList.getData().some(item => item.invoiceDate);
  const scheduleIsChange = _this.scheduleTobeVoList.getData().some(item => item.invoiceDate);
  if (!rentIsChange && !scheduleIsChange) {
    return new Promise((resolve, reject) => {
      reject("待开票信息下无特殊开票任务（未录入计划开票日期），无法提交！");
    });
  }

  // 3、	发起人提交流程时，系统校验“待开票信息”和“已开票信息”下开票总额是否等于计划开票总额（应收金额），租金类和费用类按款项名称分开校验。系统提示“请确认修改后租金是否等于为开票总额！”。
  const rentTobeInvoiceSum = _this.rentTobeVoList.getData().map(item => item.invoiceAmt).reduce((pre, cur) => cur + pre, 0).toFixed(2);
  const rentInvoiceType = _this.contractInfoVoinfo.getValue('rentInvoiceType');//租金开票方式
  if (rentInvoiceType && rentInvoiceType === 'Disposable') {//本金一次开，只需要校验利息部分
    const rentInterestInvoiceBalance = _this.rentInvoiceSumVoinfo.getValue("rentInterestInvoiceBalance").toFixed(2);// 租金未开票总额
    if (rentInterestInvoiceBalance !== rentTobeInvoiceSum) {
      return new Promise((resolve, reject) => {
        reject("请确认修改后租金是否等于开票总额！");
      });
    }
  } else {
    const rentInvoiceBalance = _this.rentInvoiceSumVoinfo.getValue("rentInvoiceBalance").toFixed(2);// 租金未开票总额
    if (rentInvoiceBalance !== rentTobeInvoiceSum) {
      return new Promise((resolve, reject) => {
        reject("请确认修改后租金是否等于开票总额！");
      });
    }
  }

  const scheduleInvoiceBalance = _this.scheduleInvoiceSumVoinfo.getValue("scheduleInvoiceBalance").toFixed(2);// 资金未开票总额
  const scheduleTobeInvoiceSum = _this.scheduleTobeVoList.getData().map(item => item.invoiceAmt).reduce((pre, cur) => cur + pre, 0).toFixed(2);
  if (scheduleInvoiceBalance !== scheduleTobeInvoiceSum) {
    return new Promise((resolve, reject) => {
      reject("请确认修改后资金是否等于开票总额！");
    });
  }
  return new Promise((resolve, reject) => {
    resolve("校验通过！");
  });
}
/** 软提示校验 */
const warnCheck = () => {
  // 4、	若某笔款项已生成开票任务，本次特殊开票维护了该笔款项的计划开票日期，发票人提交流程时，系统提示“***已存在开票任务，请确认是否提交”。
  const scheduleIds = [];
  _this.rentTobeVoList.getData().forEach(item => {
    if (item.invoiceDate) {
      scheduleIds.push(item.scheduleId);
    }
  })
  _this.scheduleTobeVoList.getData().forEach(item => {
    if (item.invoiceDate) {
      scheduleIds.push(item.scheduleId);
    }
  })

  return _this.$rest.post(`/fnat/invoiceSpecial/warnCheck`, scheduleIds, null, 'after');
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"合同基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fnat-InvoiceSpeciaContractInfo"
          dataReady={contractInfoDataReady}
          params={{
            contractId: props.param.contractId,
          }}
          reading={props.readOnly}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"租金类开票"} showArrow={true}>
        <DetailInfo
          dataFormId="fnat-InvoiceSpeciaContractInvoiceAmtInfo"
          params={{
            applyId: props.param.applyId,
          }}
          contextPath="after"
          formReady={rentInvoiceSumFormReady}
        />
        <Fieldset legend={"已开票信息"} showArrow={true}>
          <DataTable
            dataFormId="fnat-InvoiceSpeciaRentHasList"
            pageSize={0}
            contextPath="after"
            params={{ contractId: props.param.contractId }}
          />
        </Fieldset>
        <Fieldset legend={"待开票信息"} showArrow={true}>
          <DataTable
            dataFormId="fnat-InvoiceSpeciaRentTobeList"
            pageSize={0}
            contextPath="after"
            params={{ contractId: props.param.contractId, applyId: props.param.applyId, taskDefKey: props.param.workflowTask.taskDefKey }}
            formReady={rentTobeFormReady}
          />
        </Fieldset>
      </Fieldset>
      <Fieldset legend={"费用类开票"} showArrow={true}>
        <DetailInfo
          dataFormId="fnat-InvoiceSpeciaContractInvoiceAmtInfo"
          params={{
            applyId: props.param.applyId,
          }}
          contextPath="after"
          formReady={scheduleInvoiceSumFormReady}
        />
        <Fieldset legend={"已开票信息"} showArrow={true}>
          <DataTable
            dataFormId="fnat-InvoiceSpeciaScheduleHasList"
            pageSize={0}
            contextPath="after"
            params={{ contractId: props.param.contractId }}
          />
        </Fieldset>
        <Fieldset legend={"待开票信息"} showArrow={true}>
          <DataTable
            dataFormId="fnat-InvoiceSpeciaScheduleTobeList"
            pageSize={0}
            contextPath="after"
            params={{ contractId: props.param.contractId, applyId: props.param.applyId, taskDefKey: props.param.workflowTask.taskDefKey }}
            formReady={scheduleTobeFormReady}
          />
        </Fieldset>
      </Fieldset>
    </div>
  );
};
defineExpose({
  checkCommit, warnCheck
});
</script>
