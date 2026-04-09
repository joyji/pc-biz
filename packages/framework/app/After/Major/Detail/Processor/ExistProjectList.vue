<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DataTable, Fieldset } from '@amix/components';
import { openCustDetailPage, openContractDetailPage} from'@/hooks/useAfterApiHook'

const props = defineProps({
  custId: String,
  param: Object,  
});

const state = reactive({
  extParams: {
    custId: props.param.custId,
  },
});

const _this = getCurrentInstance().proxy;

onMounted(() => {});

const formReady = (voList) => {
  _this.voList = voList;
  // 业务合同编号
  // _this.voList.setColumnTemplate("contractNo", (text, record, i) => {
  //   return (
  //     <a
  //       onClick={() =>
  //         goToContract(record)
  //       }
  //     >
  //       {text}
  //     </a>
  //   );
  // });
  // 承租人名称
  // _this.voList.setColumnTemplate("custName", (text, record, i) => {
  //   return (
  //     <a
  //       onClick={() =>
  //         openEnterpriceReceiverModal(record)
  //       }
  //     >
  //       {text}
  //     </a>
  //   );
  // });
  // // 实控人
  // _this.voList.setColumnTemplate("actualControllerName", (text, record, i) => {
  //   return (
  //     <a
  //       onClick={() =>
  //         openActualControllereceiverModal(record)
  //       }
  //     >
  //       {text}
  //     </a>
  //   );
  // });
  // // 担保人
  // _this.voList.setColumnTemplate("guarantorName", (text, record, i) => {
  //   return (
  //     <a
  //       onClick={() =>
  //         openGuarantorReceiverModal(record)
  //       }
  //     >
  //       {text}
  //     </a>
  //   );
  // });
  // // 其他担保
  // _this.voList.setColumnTemplate("otherGuarantee", (text, record, i) => {
  //   return (
  //     <a
  //       onClick={() =>
  //         openEnterpriceReceiverModal(record)
  //       }
  //     >
  //       {text}
  //     </a>
  //   );
  // });
};

const openEnterpriceReceiverModal = (record) => {
  openCustDetailPage(_this, record.custId,true);
}

const openGuarantorReceiverModal = (record) =>{
  openCustDetailPage(_this, record.guarantorId,true);
}

const openActualControllereceiverModal = (record) =>{
  openCustDetailPage(_this, record.actualControllerId,true);
}

// 跳转合同详情
const goToContract = (record) => {
  openContractDetailPage(_this,record.contractId,'1')
}

const saveAll = () => {
  return new Promise((resolve, reject) => {
    Promise.all(
      Object.values(state.voInfoMap).map((voInfo) =>
        voInfo.saveWithoutValidate(null, state.extParams)
      )
    )
      .then((res) => {
        const voInfoArray = Object.entries(state.voInfoMap);
        for (let i = 0; i < voInfoArray.length && i < res.length; i++) {
          const curVoInfo = voInfoArray[i];
          const data = res[i];
          if (curVoInfo && data) {
            curVoInfo[1].setData(data);
          }
        }
        resolve(res);
      })
      .catch((err) => reject(err));
  });
};

const render = () => {
  return (
    <Fieldset legend="存续项目">
      <DataTable
        contextPath = {'after'}
        dataFormId="major-ExistProjectList"
        params={state.extParams}
        formReady={formReady}
        reading={_this.readOnlyThis}
        saveMessageEnable={false}
      />
    </Fieldset>
  );
};
defineExpose({
  saveAll,
});
</script>
