<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalGaapEntryInfo from './FiscalGaapEntryInfo'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.gaapDef = props.param.gaapDef;
_this.enabled = props.param.enabled;

const state = reactive({
  gaapEntryDef: null,
  assistDisplayType: 'none'
});

onMounted(() => {
})

const entryFormReady = (voList) => {
  _this.entryVoList = voList;
  _this.entryVoList.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openGaapEntryInfo
  }, {
    name: '删除',
    type: 'danger',
    selectBind: () => showEntryDelBtn(),
    onClick: deleteGaapEntry
  }, {
    name: '下载模板',
    type: 'primary',
    icon: 'Icon-Form-Transfer-Down-Nomal',
    onClick: downloadTemplate
  }]);
  _this.entryVoList.addTemplate([<Upload name='导入' action={`/fiscal/import/gaapEntry/${_this.gaapDef}`}
                                         onChange={uploadEntryCallback}/>]);
  _this.entryVoList.setColumnTemplate('entryCode', (text, record, i) => {
    if (text) {
      return <a onClick={() => openGaapEntryInfo(record)}>{text}</a>;
    }
  });
}
const uploadEntryCallback = (fileStatus, ret) => {
  if (fileStatus === "done") {
    _this.$Notify.success(`导入成功，导入数据${ret.response}条`);
    _this.entryVoList.refresh && _this.entryVoList.refresh();
  } else if (fileStatus === "uploading") {
    console.log('uploading')
  } else {
    _this.$Message.error('导入失败');
  }
}
const downloadTemplate = () => {
  _this.$rest.download(`/fiscal/gaapEntry/downloadGaapEntryTemplate`, 'get');
}
const showEntryDelBtn = () => {
  if (_this.enabled === 'Y') {
    return true;
  }
  const rows = _this.entryVoList.getSelectedRows();
  return rows.length !== 1;
}
const showEntryAddBtn = () => {
  return _this.enabled === 'Y';

}
const showEntrySaveBtn = () => {
  return _this.enabled === 'Y';
}
const saveGaapEntry = () => {
  const dataList = _this.entryVoList.getData();
  dataList.map((item, i) => {
    if (item.entryCode === '' || item.entryCode == null) {
      _this.$Message.error('科目编号为空，请输入！');

    }
  });
  _this.entryVoList.saveData(dataList).then(data => {
    _this.$Message.success('保存成功');
    _this.entryVoList.refresh();
  });
}
const addGaapEntryRows = () => {
  const row = {
    __key: Math.uuid(),
    gaapDef: _this.gaapDef
  };
  _this.entryVoList.addRow(row);
  setEditRow(row);
}
const setEditRow = (record) => {
  _this.entryVoList.setCellEdit(record.__key, 'entryCode');
  _this.entryVoList.setCellEdit(record.__key, 'entryName');
  _this.entryVoList.setCellEdit(record.__key, 'categoryCode');
  _this.entryVoList.setCellEdit(record.__key, 'direction');
  _this.entryVoList.setCellEdit(record.__key, 'status');
  _this.entryVoList.setColumnTemplate('entryCode', (text, row, i) => {
    if (row.__key === record.__key) {
      return <div>
                        <span style={{
                          color: "red"
                        }}>*</span>
        <Text value={text} onChange={e => onChange(e, row)}/>
      </div>;
    }
  });
}
const onChange = (e, record) => {
  // rows[0].accountNo = e;
  // state.accountNo=e;
  const dataSource = _this.entryVoList.getData();
  for (let i = 0; i < dataSource.length; i++) {
    const item = dataSource[i];
    if (item.__key === record.__key) {
      item.entryCode = e;
      return;
    }
  }
  _this.entryVoList.setData(dataSource);
}
const openGaapEntryInfo = (record) => {
  const gaapEntryDef = record ? record.gaapEntryDef : 'undefined';
  _this.$openModal(<FiscalGaapEntryInfo/>, {
    title: '会计表科目详情',
    gaapEntryDef,
    gaapDef: _this.gaapDef,
    enabled: _this.enabled,
    defaultButton: true,
    onOk: (a, b, btn) => {
      b.paramItemInfoSave((err, value) => {
        if (!err) {
          a.close();
        }
        btn.setLoading(false);
      });
    },
    refresh: entryRefresh
  });
}
const deleteGaapEntry = () => {
  const selectedRows = _this.entryVoList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除[${selectedRows[0].entryCode}]吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.entryVoList.deleteRows(selectedRows);
      assistRefresh();
    },
    onCancel: () => {

    }
  });
}
const selectRow = (key, rows) => {
  if (rows.length > 0 && rows[0].gaapEntryDef != null) {
    state.gaapEntryDef = rows[0].gaapEntryDef;
    state.entryDisplayType = '';
  } else {
    state.gaapEntryDef = null;
    state.entryDisplayType = 'none';
  }
}
const assistFormReady = (voList) => {
  _this.assistVoList = voList;
  _this.assistVoList.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addAssistRows
  }, {
    selectBind: true,
    name: '删除',
    type: 'danger',
    onClick: deleteAssistRows
  }, {
    name: '保存',
    type: 'primary',
    onClick: saveAssistInfo
  }]);
}
const saveAssistInfo = () => {
  _this.assistVoList.saveData().then(() => {
    _this.$Message.success('保存成功');
    assistRefresh();
  });
}
const addAssistRows = () => {
  _this.assistVoList.addRow({
    gaapEntryDef: state.gaapEntryDef,
    status: 'VALID'
  });
}
const deleteAssistRows = () => {
  const selectedRows = _this.assistVoList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除[${selectedRows[0].itemName}]吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.assistVoList.deleteRows(selectedRows);
    },
    onCancel: () => {

    }
  });
}
const assistRefresh = () => {
  _this.assistVoList.refresh();
}
const entryRefresh = () => {
  _this.entryVoList.refresh();
}

const render = () => {
  return <div>
    <Row>
      <Col span={12}>
        <DataTable dataFormId="configuration-FiscalGaapEntryList" params={{
          gaapDef: _this.gaapDef
        }} formReady={entryFormReady} onSelectRow={selectRow}/>
      </Col>

      <Col span={12}>
        <div style={{
          display: state.entryDisplayType
        }}>
          <DataTable dataFormId="configuration-FiscalGaapAssistSummary" formReady={assistFormReady}
                     editMode={_this.enabled !== 'Y'} params={{
            gaapEntryDef: state.gaapEntryDef
          }} showPagination={false} pageSize={999}/>
        </div>
      </Col>
    </Row>
  </div>;
}

</script>
<style lang='less'>

</style>
