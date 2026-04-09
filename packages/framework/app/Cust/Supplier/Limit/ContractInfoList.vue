<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset} from "@amix/components";
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
const props = defineProps(['suppAccessId'])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '下载',
    type: 'primary',
    onClick: downloadMethod
  }]);
  _this.volist.setColumnTemplate("suppAccessNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
            suppAccessId: record.suppAccessId,
            readOnly: true
          });
        }}>{text}</A>
    )
  })
  _this.volist.setColumnTemplate("suppCoopSignNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          _this.$flexTabs.open('合作签约详情', 'Cust/Supplier/Sign/SupplierCooperationSignApprove', {
            suppAccessId: record.suppAccessId,
            suppCoopSignId: record.suppCoopSignId,
            workflowTask: {"taskDefKey":''},
            readOnly: true,
            hfButtonFlag: true
          });
        }}>{text}</A>
    )
  })
}

const downloadMethod = () => {
  let selectedRows = _this.volist.getSelectedRows();
  let data = _this.volist.getData();
  if(selectedRows.length === 0) {
    if(data.length === 0) {
      _this.$Message.warn('暂无可下载数据！');
    }else {
      const fileIds = data.map((row) => row.lastBaseFileId)
      const params = {
        fileIds
      }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
      return;
    }
  }else if(selectedRows.length > 0) {
    const fileIds = data.map((row) => row.lastBaseFileId)
    const params = {
      fileIds
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    return;
  }
  _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows.lastBaseFileId}`, 'get' ,{},{},{},'config');
}


const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return (
    <Fieldset legend="合同信息">
      <DataTable
          dataFormId="supplier-ContractInfoList"
          params={{suppAccessId: props.suppAccessId}}
          formReady={formReady}
          contextPath={'cust'}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
