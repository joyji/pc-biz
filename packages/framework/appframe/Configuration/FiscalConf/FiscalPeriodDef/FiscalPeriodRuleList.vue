<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import NumberOrCheckbox from './NumberOrCheckbox';

const props = defineProps(["periodId", "periodCode"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({});
onMounted(() => {
})

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '保存',
    type: 'success',
    icon: 'Icon-Btn-Save-3',
    onClick: listSave
  }]);
  _this.volist.setColumnTemplate('startDay', (text, record, index, ele) => {
    return <NumberOrCheckbox record={record} column={'startDay'} onChange={value => dayChange(value, record, 'startDay')}/>;
  });
  _this.volist.setColumnTemplate('endDay', (text, record, index, ele) => {
    return <NumberOrCheckbox record={record} column={'endDay'} onChange={value => dayChange(value, record, 'endDay')}/>;
  });
}
const dayChange = (value, record, key) => {
  record[key] = value;
}
const checkBoxOnChange = (e, record, column) => {
  const checked = e.target.checked;
  if (checked) {
    record[column] = 0;
  } else {
    record[column] = null;
  }
  console.log(record);
}
const listSave = () => {
  _this.volist.saveData().then(values => {
        _this.$Message.success('保存成功');
      } // cb && cb('', values);
  ).catch(err => {
    // cb && cb(err, '');
  });
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="configuration-FiscalPeriodRuleList"
        params={{
          periodId: props.periodId,
          periodCode: props.periodCode
        }}
        formReady={formReady}
        editMode={true}
        showPagination={false}
        pageSize={999}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
