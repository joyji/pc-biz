<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscEventEntryInfo from './FiscEventEntryInfo'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});

onMounted(() => {
})

const eventEntryFormReady = (voList) => {
  _this.eventEntryVoList = voList;
  _this.eventEntryVoList.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openFiscEventEntrySummary
  }, {
    name: '删除',
    type: 'primary',
    selectBind: true,
    onClick: deleteFiscEventEntry
  }]);
  _this.eventEntryVoList.setColumnTemplate('entryName', (text, record, i) => {
    return <a onClick={() => openEventEntryInfo(record)}>{text}</a>;
  });
}
const eventParamFormReady = (voList) => {
  _this.eventParamVoList = voList;
  _this.eventParamVoList.addButton([{
    name: '新增',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addFiscEventParam
  }, {
    name: '保存',
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: saveFiscEventParam
  }, {
    selectBind: true,
    name: '删除',
    type: 'primary',
    onClick: deleteFiscEventParam
  }]);
}
const addFiscEventParam = () => {
  _this.eventParamVoList.addRow([{
    "eventDef": props.param.eventDef
  }]);
}
const deleteFiscEventParam = () => {
  const selectedRows = _this.eventParamVoList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.eventParamVoList.deleteRows(selectedRows);
    },
    onCancel: () => {
    }
  });
}
const saveFiscEventParam = () => {
  const dataList = _this.eventParamVoList.getData().map(item => {
    return {
      ...item,
      "eventDef": props.param.eventDef
    };
  });
  _this.eventParamVoList.saveData(dataList).then(() => {
    _this.$Message.success('保存成功');
    paramTableRefresh && paramTableRefresh();
  });
}
const paramTableRefresh = () => {
  _this.eventParamVoList.refresh();
}
const entryTableRefresh = () => {
  _this.eventEntryVoList.refresh();
}
const deleteFiscEventEntry = () => {
  const selectedRows = _this.eventEntryVoList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    onOk: () => {
      _this.eventEntryVoList.deleteRows(selectedRows);
    },
    onCancel: () => {
    }
  });
}
const openEventEntryInfo = (record) => {
  const selectedRows = record;
  openFiscEventEntry(selectedRows.eventEntryDef, '记账分录详情');
}
const openFiscEventEntrySummary = () => {
  openFiscEventEntry(undefined, '新增记账分录');
}
const openFiscEventEntry = (eventEntryDef, title) => {
  _this.$openModal(<FiscEventEntryInfo eventDef={props.param.eventDef}
                                       eventEntryDef={eventEntryDef} {...props}{...attrs} />, {
    title,
    width: '35%',
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.fiscEventEntrySave((err, value) => {
        if (!err) {
          modal.close();
          entryTableRefresh && entryTableRefresh();
        } else {
          but.setDisabled(false);
        }
      });
    },
    onCancel(a, b) {
    }
  });
}

const render = () => {
  return <div>
    <Fieldset legend="事件科目" headerType='gist' toggle={true} >
      <DataTable
          dataFormId="configuration-FiscEventEntryList"
          formReady={eventEntryFormReady}
          params={{
            eventDef: props.param.eventDef
          }}
          showPagination={false}
          pageSize={999}
      />
    </Fieldset>
    <Fieldset legend="事件参数" headerType='gist' toggle={true} >
      <DataTable
          dataFormId="configuration-FiscEventParamList"
          formReady={eventParamFormReady}
          params={{
            eventDef: props.param.eventDef
          }}
          editMode={true}
          showPagination={false}
          pageSize={999}
          isInnerTable={true}
      />
    </Fieldset>
  </div>;
}

</script>
<style lang='less'>

</style>
