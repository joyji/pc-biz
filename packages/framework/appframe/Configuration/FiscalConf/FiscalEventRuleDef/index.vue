<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscEventDefInfo from '../FiscalEventDef/FiscEventDefInfo'
import {syncGetPageAuth} from "../../../../src/lib/pageauth";

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const eventFormReady = async (voList) => {
  _this.voList = voList;
  // 页面权限判断
  if (await syncGetPageAuth('configuration-FiscEventDefList-Rule') === "rw") {
    _this.voList.addButton([{
      selectBind: true,
      name: '指定配置规则',
      type: 'primary',
      onClick: fiscEventRuleConf
    }]);
  }
}
const fiscEventRuleConf = () => {
  const row = _this.voList.getSelectedRow();
  _this.$flexTabs.open(`事件规则配置|${row.eventName}`, 'Configuration/FiscalConf/FiscalEventRuleDef/FiscEventEntryList', {
    eventDef: row.eventDef,
    ...props
  });
}
const openFiscEventSummary = () => {
  openFiscEvent(null, '新增财务事件');
}
const openFiscEvent = (eventDef, title) => {
  _this.$openModal(<FiscEventDefInfo eventDef={eventDef}/>, {
    title,
    defaultButton: true,
    width: '35%',
    onOk: (modal, component, but) => {
      component.fiscEventSave((err, value) => {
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

const render = () => {
  return <div>
    <DataTable
        dataFormId="configuration-FiscEventDefList"
        formReady={eventFormReady}
        onSelectRow={_this.eventSelectRow}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
