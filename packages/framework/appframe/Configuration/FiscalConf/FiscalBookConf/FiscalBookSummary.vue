<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["refresh"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemSuffix('periodName', () => {
    return <DataTablePicker
        dataFormId="configuration-FiscalPeriodListForBook"
        pageSize={5}
        title={langData.base.appframe.configuration.selectSystemAccountStandards}
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            periodName: row.periodName,
            periodCode: row.periodCode
          });
        }}
    />;
  });
  _this.voInfo.setItemSuffix('gaapName', () => {
    return <DataTablePicker
        dataFormId="configuration-ConfFiscGaapList"
        pageSize={5}
        title={langData.base.appframe.configuration.selectMainCompany}
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            gaapDef: row.gaapDef,
            gaapName: row.gaapName
          });
        }}/>;
  });
  _this.voInfo.setItemSuffix('mainCorpName', () => {
    return <DataTablePicker
        dataFormId="configuration-CorpList" pageSize={5}
        title={langData.base.appframe.configuration.selectMainCompany}
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            mainCorpId: row.corpId,
            mainCorpName: row.corpName
          });
        }}/>;
  });
}
const summarySave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    } else {
      const {
        refresh
      } = props;
      refresh && refresh();
    }
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalBookSummary"
        formReady={formReady}
        labelWidth="100px"
    />
  </div>;
}
defineExpose({summarySave})
</script>
<style lang='less'>

</style>
