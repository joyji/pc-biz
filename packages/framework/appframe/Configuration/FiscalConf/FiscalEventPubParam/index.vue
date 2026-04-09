<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscEventPubParamInfo from './FiscEventPubParamInfo';

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openFiscEventPubParamSummary
  }, {
    name: '详情',
    type: 'primary',
    selectBind: true,
    onClick: openFiscEventPubParamInfo
  }, {
    name: '删除',
    type: 'primary',
    selectBind: true,
    onClick: deleteFiscEventPubParam
  }]);
}
const deleteFiscEventPubParam = () => {
  const selectedRows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows);
    },
    onCancel: () => {
    }
  });
}
const openFiscEventPubParamInfo = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length !== 1) {
    _this.$Message.info('请先选择一行！');
    return;
  }
  openPubParamModal(selectedRows[0].itemCode, '事件公共参数详情');
}
const openPubParamModal = (itemCode, title) => {
  _this.$openModal(<FiscEventPubParamInfo eventDef='public' itemCode={itemCode}/>, {
    title,
    width: '35%',
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.pubParamSave((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh && tableRefresh();
        } else {
          but.setDisabled(false);
        }
      });
    },
    onCancel(a, b) {
    }
  });
}
const tableRefresh = () => {
  _this.voList.refresh();
}
const openFiscEventPubParamSummary = () => {
  openPubParamModal(null, '新增事件公共参数');
}

const render = () => {
  return <div>
    <DataTable dataFormId="configuration-FiscEventPubParamList" formReady={formReady}/>
  </div>;
}

</script>
<style lang='less'>

</style>
