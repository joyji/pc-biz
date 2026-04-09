<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscBookEntryInfo from './FiscBookEntryInfo';

const props = defineProps(["param", "bookCode", "bookStatus"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.readOnly = props.param.readOnly;

const state = reactive({
  entryDisplayType: 'none',
  bookEntryId: null,
  bookCode: props.bookCode,
  statusFlag: props.bookStatus === "Enable"
});
onMounted(() => {
  readerOnly()
})

watch(state.statusFlag, () => {
  updateButton();
})

const entryFormReady = (voInfo) => {
  _this.entryVoList = voInfo;
  _this.entryVoList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addFiscalBookEntryRows,
    disabled: state.statusFlag || _this.readOnly
  }, {
    name: langData.base.appframe.configuration.detail,
    selectBind: true,
    type: 'primary',
    onClick: openFiscBookEntryInfo
  }, {
    name: langData.base.appframe.configuration.delete,
    selectBind: true,
    type: 'primary',
    onClick: deleteFiscBookEntry,
    disabled: state.statusFlag || _this.readOnly
  }, {
    name: langData.base.appframe.configuration.save,
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: saveFiscBookEntry,
    disabled: state.statusFlag || _this.readOnly
  }]);
}
const assistFormReady = (voInfo) => {
  _this.assistVoInfo = voInfo;
  _this.assistVoInfo.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addFiscalBookAssistRows,
    disabled: state.statusFlag || _this.readOnly
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    type: 'primary',
    onClick: deleteFiscalBookAssist,
    disabled: state.statusFlag || _this.readOnly
  }, {
    name: langData.base.appframe.configuration.save,
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: saveFiscalBookAssist,
    disabled: state.statusFlag || _this.readOnly
  }]);
}
const deleteFiscalBookAssist = () => {
  const dataList = _this.assistVoInfo.getSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.assistVoInfo.deleteRows(dataList);
    }
  });
}
const saveFiscBookEntry = () => {
  const dataList = _this.entryVoList.getData().map(item => {
    return {
      ...item,
      "bookCode": props.bookCode,
      "status": 'VALID'
    };
  });
  _this.entryVoList.saveData(dataList).then(() => {
    _this.$Message.success(langData.base.appframe.configuration.saveSuccess);
    tableRefresh && tableRefresh();
  });
}
const saveFiscalBookAssist = () => {
  const dataList = _this.assistVoInfo.getData().map(item => {
    return {
      ...item,
      "bookEntryId": state.bookEntryId
    };
  });
  _this.assistVoInfo.saveData(dataList).then(() => {
    _this.$Message.success(langData.base.appframe.configuration.saveSuccess);
  });
}
const addFiscalBookAssistRows = () => {
  _this.assistVoInfo.addRow([{
    "bookEntryId": state.bookEntryId
  }]);
}
const openFiscBookEntryInfo = () => {
  const dataList = _this.entryVoList.getSelectedRows();
  const row = dataList[0];
  const {
    bookEntryId
  } = row;
  const flag = state.statusFlag;
  _this.$openModal(<FiscBookEntryInfo bookEntryId={bookEntryId} flag={flag} readOnly={_this.readOnly}/>, {
    title: langData.base.appframe.configuration.accountDetail,
    defaultButton: !_this.readOnly,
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
const addFiscalBookEntryRows = () => {
  _this.entryVoList.addRow([{
    "bookCode": props.bookCode,
    "status": 'VALID'
  }]);
}
const deleteFiscBookEntry = () => {
  const selectedRows = _this.entryVoList.getSelectedRows();
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseSelectOneLine);
    return;
  }
  const selectedRow = selectedRows[0];
  if (selectedRow.gaapEntryDef) {
    _this.$Message.error(langData.base.appframe.configuration.canOnlyDeleteManuallyDetailCourse);
    return;
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.entryVoList.deleteRows([selectedRow]);
      state.bookEntryId = null;
      state.entryDisplayType = 'none';
    }
  });
}
const tableRefresh = () => {
  _this.entryVoList.refresh();
}

const dataReady = (voInfo) => {
  readerOnly();
}
const readerOnly = () => {
  const bookCode = state.bookCode;
  _this.$rest.get(`/configuration/fiscalBook/getFiscBook/${bookCode}`).then(data => {
    const bookStatus = data.bookStatus;
    // 设置不同用户列表可读权限
    if (_this.readOnly) {
      _this.entryVoList && _this.entryVoList.setEditMode(false);
      _this.assistVoInfo && _this.assistVoInfo.setEditMode(false);
    } else {
      if (bookStatus === "Enable") {
        _this.entryVoList && _this.entryVoList.setEditMode(false);
        _this.assistVoInfo && _this.assistVoInfo.setEditMode(false);
        state.statusFlag = true;
      } else {
        _this.entryVoList && _this.entryVoList.setEditMode(true);
        _this.assistVoInfo && _this.assistVoInfo.setEditMode(true);
        state.statusFlag = false;
      }
    }
  });
}
const updateButton = (value) => {
  _this.entryVoList && _this.entryVoList.updateBtn([{
    name: langData.base.appframe.configuration.add,
    index: 0,
    type: 'primary',
    onClick: addFiscalBookEntryRows,
    disabled: state.statusFlag
  }, {
    name: langData.base.appframe.configuration.delete,
    index: 2,
    selectBind: true,
    type: 'primary',
    onClick: deleteFiscBookEntry,
    disabled: state.statusFlag
  }, {
    name: langData.base.appframe.configuration.save,
    index: 2,
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: saveFiscBookEntry,
    disabled: state.statusFlag
  }]);
  _this.assistVoInfo && _this.assistVoInfo.updateBtn([{
    name: langData.base.appframe.configuration.add,
    index: 0,
    type: 'primary',
    onClick: addFiscalBookAssistRows,
    disabled: state.statusFlag
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    index: 1,
    type: 'primary',
    onClick: deleteFiscalBookAssist,
    disabled: state.statusFlag
  }, {
    name: langData.base.appframe.configuration.save,
    index: 2,
    icon: 'Icon-Btn-Save-3',
    type: 'success',
    onClick: saveFiscalBookAssist,
    disabled: state.statusFlag
  }]);
}
const selectRow = (key, rows) => {
  if (rows.length > 0 && rows[0].gaapEntryDef != null) {
    state.bookEntryId = rows[0].bookEntryId;
    state.entryDisplayType = '';
  } else {
    state.bookEntryId = null;
    state.entryDisplayType = 'none';
  }
}

const render = () => {
  return <div>
    <Row>
      <Col span={12}>
        <DataTable dataFormId="configuration-FiscBookEntryList" formReady={entryFormReady} dataReady={dataReady}
                   params={{
                     bookCode: props.bookCode
                   }} editMode={!_this.readOnly} showPagination={false} pageSize={999} onSelectRow={selectRow}/>
      </Col>
      <Col span={12}>
        <div style={{
          display: state.entryDisplayType
        }}>
          <DataTable dataFormId="configuration-FiscalBookAssistSummary" formReady={assistFormReady} params={{
            bookEntryId: state.bookEntryId
          }} editMode={!_this.readOnly} showPagination={false} pageSize={999}/>
        </div>
      </Col>
    </Row>
  </div>;
}

</script>
<style lang='less'>

</style>
