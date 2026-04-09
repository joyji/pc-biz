<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Upload } from '@amix/components';
import { reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  id: {
    type: String
  },
  declarationCycle: {
    type: String,
  },
  businessDirection: {
    type: String,
  },
  companyEntity: {
    type: String,
  }
})
const attrs = useAttrs()
const state = reactive({
  id: '',
  infoReady: false,
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      icon: 'Icon-Btn-Add-2',
      name: '导出',
      onClick: () => handleExport()
    },

  ]);

};

const dataReady = (voList) => {
  _this.voList.setColumnTemplate('independentFlag', (text, record, index) => {
    if (record.independentFlagInfo === '1') {
      return <span style={{ color: 'red' }}>{text}</span>
    }
    return text;
  })

};
const handleExport = (voList) => {
  _this.voList.exportExcel(true, '保险申报差异对比.xlsx');
}

const render = () => {
  return (
    <DataTable
      dataFormId="insurance-insuranceContrast"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{
        declarationCycle: props.declarationCycle,
        businessDirection: props.businessDirection,
        companyEntity: props.companyEntity
      }}
    />
  )
}
</script>