<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { openContractDetailPage,openCustDetailPage } from'@/hooks/useAfterApiHook'

const props = defineProps(['param']);
const _this = getCurrentInstance().proxy;


const formReady = async (volist) => {
  _this.volist = volist;
  // 业务合同编号
  _this.volist.setColumnTemplate("contractNo", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openContractDetailPage(_this, record.contractId, '1', 'Y')}>{text}</a>
      </div>
    )
  });
  // 实控人
  _this.volist.setColumnTemplate("actualControllerName", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openCustDetailPage(_this, record.actualControllerId, true)}>{text}</a>
      </div>
    )
  });
  // 担保人 guarantorName  guarantorId
  _this.volist.setColumnTemplate("guarantorName", (text, record, i) => {
    const id = record.guarantorId;
    const ids = id && id.split(',');
    const names = text && text.split(',');
    if (text) {
      return h('div', names.map((item, i) => {
        return h('a', {innerHTML: item + (i === names.length - 1 ? '' : ','), onClick: () => openCustDetailPage(_this, ids[i], true)})
      }))
    }
    return '';
  });
  // 其他担保 otherGuarantorName otherGuarantorId
  _this.volist.setColumnTemplate("otherGuarantorName", (text, record, i) => {
    const id = record.otherGuarantorId;
    const ids = id && id.split(',');
    const names = text && text.split(',');
    if (text) {
      return h('div', names.map((item, i) => {
        return h('a', {innerHTML: item + (i === names.length - 1 ? '' : ','), onClick: () => openCustDetailPage(_this, ids[i], true)})
      }))
    }
    return '';
  });
  _this.volist.setColFixed(['contractNo'], "left");

};
const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="custfollowup-SubsistContractList"
        formReady={formReady}
        contextPath="after"
        closeSelection={true}
        params={{
          pmId: props.param.projectManager,
          custId: props.param.custId,
          applyId: props.param.id,
        }}
      />
    </div>
  );
};
defineExpose({});
</script>
