<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["payer"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("payer", props.payer);

  _this.voinfo.setItemSuffix('name', () => {
    return <DataTablePicker params={{ payer: props.payer }}
      dataFormId="collection-SelectCustContactList" pageSize={10}
      title='选择联系人'
      contextPath="after"
      onOk={(e, row) => {
        row && voinfo.setData({
          id: row.id,
          contractId: row.contractId,
          name: row.name,
          gender: row.gender,
          phone: row.phone,
          custId: row.custId,
          custName: row.custName,
          relation: row.relation,
          remark: row.remark,
          isRecipient: row.isRecipient,
          custSource: row.custSource,
          custType: row.custType,
          threeElementCheck: row.threeElementCheck,
          twoElementCheck: row.twoElementCheck
        });
      }} />;
  });
};
const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};
const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="collection-CollCustContactSummary"
        formReady={formReady}
        contextPath="after"
      />
    </div>
  );
};
defineExpose({ save });
</script>
