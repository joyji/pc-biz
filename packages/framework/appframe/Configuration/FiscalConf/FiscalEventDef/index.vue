<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscEventDefInfo from './FiscEventDefInfo'
import FiscEventEntryList from '../FiscalEventRuleDef/FiscEventEntryList';

const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.LinkedTemplate = {
  code: "eventName",
  cb: (text, record, i) => {
    return (
        <a onClick={(e) => openFiscEventInfo(record, e)}>{text}</a>
    )
  }
}

const state = reactive({
  fiscEventEntryDisplayType: 'none',
  eventDef: null,

});

const eventFormReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    name: '新增财务事件',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openFiscEventSummary
  }, {
    selectBind: rows => showDeleteBtn(rows),
    name: '删除财务事件',
    type: 'primary',
    onClick: deleteFiscEvent
  }]);
  _this.voList.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
}
const openFiscEventInfo = (record, e) => {
  e.stopPropagation();
  openFiscEvent(record.eventDef, '财务事件详情');
}
const showDeleteBtn = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
  const enabled = rows[0].enabled;
  return enabled === 'Y';
}
const deleteFiscEvent = () => {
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
const openFiscEventSummary = () => {
  openFiscEvent(null, '新增财务事件');
}
const openFiscEvent = (eventDef, title) => {
  const readOnly = _this.auth === 'r';
  _this.$openModal(<FiscEventDefInfo eventDef={eventDef} readOnly={readOnly}/>, {
    title,
    defaultButton: !readOnly,
    width: '35%',
    onOk: (modal, component, but) => {
      component.fiscEventSave((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh && tableRefresh();
        } else {
          but.setLoading(false);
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
const eventSelectRow = (keys, rows) => {
  if (rows.length > 0) {
    state.eventDef = rows[0].eventDef;
  } else {
    state.eventDef = null;
  }
}

const render = () => {
  const {
    eventDef
  } = state;
  return <div style={{
    display: 'flex'
  }}>
    <div style={{
      width: '50%'
    }}>
      <DataTable
          dataFormId="configuration-FiscEventDefList"
          formReady={eventFormReady}
          onSelectRow={eventSelectRow}
          operationFunction={_this.LinkedTemplate}
      />
    </div>
    <div style={{
      width: '50%'
    }}>
      {eventDef ? <FiscEventEntryList param={{
        'eventDef': eventDef
      }}/> : <></>}

    </div>
  </div>;
}

</script>
<style lang='less'>

</style>
