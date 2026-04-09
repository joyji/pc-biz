<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import {getAuditConfig} from "@/lib/rest";

const props = defineProps({
  contractId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;

  _this.voList.setColumnTemplate('importBeforeName', (text, record) => {
    if (text) {
      return (<>{text}<Icon type='gy-download'style={{marginLeft:'10px'}} onClick={()=>downloadItem(record.importBeforeFileId)}/></>)
    } else {
      return null;
    }
  });

  _this.voList.setColumnTemplate('importAfterName', (text, record) => {
    if (text) {
      return (<>{text}<Icon type='gy-download'style={{marginLeft:'10px'}} onClick={()=>downloadItem(record.importAfterFileId)}/></>)
    } else {
      return null;
    }
  });

}

const downloadItem = (fileId)=>{
  _this.$rest.download(`/file/opr/downloadFileByFileId/${fileId}`, 'get' ,{},{},{},'config');
}
const render = () => {
  return <DataTable
      dataFormId="insurance-OldInsuranceLog"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
  />;
}
</script>
<style lang='less'>

</style>
