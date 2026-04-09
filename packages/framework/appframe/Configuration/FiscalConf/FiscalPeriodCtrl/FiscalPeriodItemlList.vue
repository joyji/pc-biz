<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(["bookCode", "periodItemYear"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addPeriod
  }]);
  _this.volist.setColumnTemplate('operate', (text, record, i) => {
    return <div>
      <Button type='primary' onClick={() => editRecord(record)}>编辑</Button>
      <Button type='success' icon='Icon-Btn-Save-3' onClick={() => savePeriod(record)}>保存</Button>
      <Button type='primary' onClick={() => deletePeriod(record)}>删除</Button>
    </div>;
  });
  _this.volist.setColumnTemplate('periodStatus', (text, record, i) => {
    return <Switch defaultChecked={record.periodStatus === 'OPEN'} disabled={record.periodStatus === 'OPEN'}
                   onChange={checked => {
                     if (checked && record.periodItemId) {
                       operatePeriod(record);
                     }
                     record.periodStatus = checked ? 'OPEN' : 'CLOSE';
                   }}/>;
  });
}
const addPeriod = () => {
  const {
    bookCode,
    periodItemYear
  } = props;
  _this.volist.addRow({
    periodItemYear,
    bookCode
  });
  _this.volist.setColumnsReadOnly('periodItemYear');
}
const editRecord = (record) => {
  _this.volist.setCellEdit(record.__key, ['startDate', 'endDate', 'periodStatus']);
}
const savePeriod = (record) => {
  _this.volist.saveData([record], true).then(data => {
    _this.volist.setCellReadOnly(record.__key, ['startDate', 'endDate', 'periodStatus']);
    tableRefresh();
  }).catch(e => {
    _this.$Modal.error({
      title: '错误提示',
      content: e.message
    });
  });
}
const deletePeriod = (record) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel,
    onOk: () => {
      _this.volist.deleteRow(record).then(data => {
        // if (data) {
        //     _this.$Message.success('删除成功');
        // }
        tableRefresh();
      }).catch(e => {
        _this.$Modal.error({
          title: '错误提示',
          content: e.message
        });
      });
    },
    onCancel: () => {

    }
  });
}
const operatePeriod = (record) => {
  _this.volist.invoke('changePeriodStatus', {
    periodItemId: record.periodItemId,
    periodStatus: record.periodStatus
  }).then(value => {
    console.log(value);
    if (value === 'SUCCESS') {
      tableRefresh();
    } else {
      _this.$Notify.error(value);
    }
  }).catch(err => {
    _this.$Message.error(err.message);
  });
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  const {
    bookCode,
    periodItemYear
  } = props;
  return <div>
    <DataTable dataFormId="configuration-FiscalPeriodItemList" formReady={formReady} params={{
      bookCode,
      periodItemYear
    }} pageSize={15} majorKey='__key'/>
  </div>;
}

</script>
<style lang='less'>

</style>
