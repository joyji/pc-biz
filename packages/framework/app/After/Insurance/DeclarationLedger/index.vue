<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Button } from '@amix/components';
import { utils } from '@amix/tools';
const { formatDate } = utils;
let _this  = getCurrentInstance().proxy
_this.voList = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
  {
    type: 'secondary',
    icon: 'Icon-Btn-Download-4',
    name: '导出',
    onClick: () => handleExport()
  },
  
]);
 };
 

const dataReady = (voList) => {
  
};

const handleExport = () => {
   const dateStr = formatDate(new Date(), 'yyyyMMddhhmmss');
  _this.voList.exportExcel(true,'保险申报台账_'+dateStr);
}

const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="insurance-InsuranceDeclarationLedger"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          autoScroll={true}
          pageSize={20}
          enableTotal
      />
    </div>
     
  )
}
</script>

<style lang="less">

</style>
