<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", "bookCode"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnly = props.param.readOnly;

const state = reactive({
  bookCode: props.bookCode
});

const readerOnly = () => {
  const bookCode = state.bookCode;
  _this.$rest.get(`/configuration/fiscalBook/getFiscBook/${bookCode}`).then(data => {
    const bookStatus = data.bookStatus;
    if (bookStatus === "Enable") {
      _this.voInfo.setAllReadingMode(true);
      _this.voInfo.setReadingMode('bookStatus', false);
    } else {
      _this.voInfo.setAllReadingMode(false);
    }
  });
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  const data = _this.voInfo.getData();
  if (data.bookStatus !== "Enable") {
    _this.voInfo.addButton([{
      name: langData.base.appframe.configuration.save,
      type: 'success',
      icon: 'Icon-Btn-Save-3',
      onClick: infoSave
    }]);
  }
  _this.voInfo.setItemSuffix('mainCorpName', () => {
    return <DataTablePicker
        dataFormId="configuration-CorpList"
        pageSize={5}
        title={langData.base.appframe.configuration.selectMainCompany}
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            mainCorpId: row.corpId,
            mainCorpName: row.corpName,
            unifiedCreditCode: row.unifiedCreditCode,
            taxNature: row.taxNature,
            telephone: row.telephone,
            taxNo: row.taxNo,
            raxRate: row.raxRate,
            email: row.email,
            bankAccountNo: row.bankAccountNo,
            address: row.address,
            faxNo: row.faxNo
          });
        }}/>;
  });
  readerOnly();
}
const infoSave = () => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Notify.error({
        message: langData.base.appframe.configuration.saveFailed
      });
    }
    props.param.refresh && props.param.refresh();
    _this.voInfo.refresh();
    if (values.bookStatus === "Enable") {
      _this.voInfo.setAllReadingMode(true);
      _this.voInfo.setReadingMode('bookStatus', false);
    } else {
      _this.voInfo.setAllReadingMode(false);
    }
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-FiscalBookInfo"
        formReady={formReady}
        params={{
          bookCode: props.bookCode
        }}
        reading={_this.readOnly}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
