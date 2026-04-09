<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import SettleInfo from './SettleInfo';

const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
      name: '结账',
      type: 'primary',
      permissionCode: 'B492',
      onClick: settle,
  }]);
}

// 结账
const settle = () => {
  _this.modal = _this.$openModal(<SettleInfo tableRefresh={tableRefresh} getModal={() => _this.modal} />, {
    defaultButton: false,
    title: '结账',
    width: '600px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
    },
    onCancel: (a, b) => {
    }
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable dataFormId="monthlysettlement-SettlementInfoList"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
    />
  </div>;
}
</script>
