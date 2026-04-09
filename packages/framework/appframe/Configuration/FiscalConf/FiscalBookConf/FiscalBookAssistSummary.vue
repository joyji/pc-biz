<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["bookEntryId", "refresh"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.addButton([{
    name: langData.base.appframe.configuration.add,
    icon: 'Icon-Btn-Add-2',
    onClick: addFiscalBookAssistRows
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteFiscalBookAssist
  }, {
    icon: 'Icon-Btn-Save-3',
    type: 'success',
    name: langData.base.appframe.configuration.save,
    onClick: saveFiscalBookAssist
  }]);
}
const paramItemInfoSave = (cb) => {
  _this.voInfo.setValue("bookEntryId", props.bookEntryId);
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
    <DataTable
        dataFormId="configuration-FiscalBookAssistSummary"
        formReady={formReady}
        editMode={true}
        params={{
          bookEntryId: props.bookEntryId
        }}
        showPagination={false}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
