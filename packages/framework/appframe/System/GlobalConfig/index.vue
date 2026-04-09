<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import GlobalConfigSummary from './GlobalConfigSummary';

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: langData.base.appframe.common.edit,
    type: 'primary',
    selectBind: true,
    onClick: editGlobalValue
  }]);
}
const editGlobalValue = () => {
  const rows = _this.volist.getSelectedRows();
  _this.$openModal(<GlobalConfigSummary/>, {
    title: langData.base.appframe.common.edit,
    globalKey: rows[0].globalKey,
    defaultButton: true,
    onOk: (modal, com, btn) => {
      com.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh && tableRefresh();
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="system-GlobalConfigList"
        formReady={formReady}
        hideAdBtn={true}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
