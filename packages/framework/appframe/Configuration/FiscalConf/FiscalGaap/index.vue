<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalGaapSummary from "./FiscalGaapSummary"

const props = defineProps(["flexTabs"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.LinkedTemplate = {
  code: "gaapName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => editFiscGaapInfo(record)}>{text}</a>
    )
  }
}

const state = reactive({
  gaapDef: null,
  paramTabDisplayType: 'none'
});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    name: '新增会计科目表',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openFiscGaapSummary
  }, {
    name: '删除会计科目表',
    onClick: deleteFiscGaap,
    icon: 'Icon-Btn-Delete1',
    type: 'danger',
    selectBind: rows => showDeleteBtn(rows)
  }]);
  _this.voList.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
  _this.voList.setColumnTemplate('enabled', (text, record, i) => {
    return <Switch defaultChecked={record.enabled === 'Y'} onChange={checked => enabledOnChange(checked, record)}/>;
  });
}
const enabledOnChange = (checked, record) => {
  record.enabled = checked ? 'Y' : 'N';
  _this.voList.saveData([record], true).then(data => {
    tableRefresh();
  });
}
const showDeleteBtn = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
  const enabled = rows[0].enabled;
  return enabled === 'Y';
}
const selectRow = (key, rows) => {
  state.gaapDef = rows[0].gaapDef;
  state.paramTabDisplayType = '';
}
const openFiscalGaapEntryList = () => {
  const row = _this.voList.getSelectedRow();
  const {
    gaapDef,
    gaapName,
    enabled
  } = row;
  _this.$flexTabs.open(`会计科目|${gaapName}`, 'Configuration/FiscalConf/FiscalGaap/FiscalGaapEntryList', {
    gaapDef,
    enabled
  });
}
const editFiscGaapInfo = (row) => {
  _this.$flexTabs.open(`会计科目|${row.gaapName}`, 'Configuration/FiscalConf/FiscalGaap/FiscalGaapTab', {
    ...row
  });
}
const openFiscGaapSummary = () => {
  _this.$openModal(<FiscalGaapSummary/>, {
    title: '新增会计科目表',
    width: '750px',
    defaultButton: true,
    onOk: (a, b, btn) => {
      b.paramInfoSave((err, value) => {
        if (!err) {
          a.close();
        } else {
          btn.setDisabled(false);
        }
      });
    },
    onCancel: (a, b) => {
    },
    refresh: tableRefresh
  });
}
const deleteFiscGaap = () => {
  const selectedRows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除[${selectedRows[0].gaapName}]吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows);
    },
    onCancel: () => {

    }
  });
}
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="configuration-FiscGaapList"
        formReady={formReady}
        showPagination={false}
        operationFunction={_this.LinkedTemplate}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
