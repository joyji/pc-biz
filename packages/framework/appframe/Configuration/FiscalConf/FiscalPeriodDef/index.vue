<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalPeriodDefInfo from './FiscalPeriodDefInfo';

const props = defineProps(["flexTabs", "flextabs"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.LinkedTemplate = {
  code: "periodName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickName(record)}>{text}</a>
    )
  }
}

const state = reactive({});

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '新增会计期间',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addFiscalPeriodDef
  }, {
    name: '删除',
    onClick: deleteSelectedRows,
    selectBind: rows => showDeleteBtn(rows)
  }]);
  _this.volist.setColumnTemplate('enabled', (taxt, record, i, ele) => {
    return <Switch checked={record.enabled === 'Y'} onChange={checked => enabledOnChange(checked, record)}/>;
  });
}
const enabledOnChange = (checked, record) => {
  record.enabled = checked ? 'Y' : 'N';
  _this.volist.saveData([record], true);
}
const dataReady = (volist) => {
  _this.volist.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
}
const clickName = (record) => {
  _this.$flexTabs.open(`会计期间[${record.periodName}]`, 'Configuration/FiscalConf/FiscalPeriodDef/FiscalPeriodTab', {
    ...record
  });
}
const showDeleteBtn = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
  const enabled = rows[0].enabled;
  return enabled === 'Y';
}
const addFiscalPeriodDef = () => {
  _this.$openModal(<FiscalPeriodDefInfo/>, {
    title: "新增会计期间",
    width: "40%",
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.infoSave((err, value) => {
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
const viewFiscalPeriodRule = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // _this.$openModal(<FiscalPeriodRuleList/>,{
  //     title: "创建规则",
  //     periodId: selectedRow.periodId ,
  //     periodCode: selectedRow.periodCode ,
  //     defaultButton: true,
  //     onOk: (modal, component,btn) => {
  //         component.listSave((err, value) => {
  //             if (!err) {
  //                 modal.close();
  //                 tableRefresh && tableRefresh();
  //             } else {
  //                 _this.$Notify.error(err);
  //                 btn.setLoading(false);
  //             }
  //         });
  //     },
  //     onCancel(a, b) {
  //     }
  // })
  _this.$flextabs.open(`会计期间[${selectedRow.periodName}]`, 'Configuration/FiscalConf/FiscalPeriodDef/FiscalPeriodTab', {
    ...selectedRow
  });
}
const deleteSelectedRows = () => {
  const selectedRow = _this.volist.getSelectedRow();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.volist.deleteRow(selectedRow);
      tableRefresh();
    }
  });
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable dataFormId="configuration-FiscalPeriodDefList" formReady={formReady} dataReady={dataReady}
               operationFunction={_this.LinkedTemplate}/>
  </div>;
}

</script>
<style lang='less'>

</style>
