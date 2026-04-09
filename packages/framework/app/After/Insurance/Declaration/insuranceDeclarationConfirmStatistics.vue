<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Upload } from '@amix/components';
import { reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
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


const queryParameter = {
  declarationCycle: props.declarationCycle,
  businessDirection: props.businessDirection,
  companyEntity: props.companyEntity
}
const attrs = useAttrs()
const state = reactive({
  id: '',
  infoReady: false,
})


const formReady = (voList) => {
  _this.voList = voList
};

const dataReady = (voList) => {
  _this.voList = voList;
  const dataList = _this.voList.getData();
  dataList.forEach((item) => {
    item.declarationCycle= props.declarationCycle;
    item.businessDirection= props.businessDirection;
    item.companyEntity= props.companyEntity;			
	});
};

const render = () => {
  return (
    <DataTable
      dataFormId="insurance-insuranceDeclarationConfirmStatistics"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={queryParameter}
    />
  )
}
</script>