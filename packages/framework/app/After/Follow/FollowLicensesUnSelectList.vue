<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import {onUnmounted} from "vue";
import { useAppStore } from '@/stores/app'
import FollowLicensesCustTab from './FollowLicensesCustTab'
const store = useAppStore()
const activeTabId = store.activeTabId

const props = defineProps({
  batchNo: String,
  taskDefKey: String,
  taskName: String,
  allRefresh:Function,
  readOnly:Boolean
})
const _this = getCurrentInstance().proxy;
let insThis = {};

const formReady = (volist) => {
  insThis.volist = volist;
  if (!props.readOnly) {
    insThis.volist.addButton([{
      name: '批量上传附件',
      type: 'primary',
      onClick: uploaderAll
    }]);
  }
}

const dataReady = (volist) =>{
  insThis.volist = volist;
  insThis.volist.setColumnWidth(['licenseNo','fileName'],'200px');
  insThis.volist.setColumnWidth(['licenseApproveDate','licenseExpiryDate','licenseReceivedDate','bizDirectionSegmentation'], '100px');
  insThis.volist.setColFixed(['contractNo','custName'])
}

const refreshList = () =>{
  insThis.volist.refresh()
}

const uploaderAll = () =>{
  let rows = insThis.volist.getSelectedRows();

  _this.$openModal(<FollowLicensesCustTab isSelected ={false} selectedRows ={rows} batchNo ={props.batchNo} />, {
    title: '批量上传附件',
    defaultButton: true,
    getContainer: () => document.getElementById(activeTabId),
    width:'900px',
    onOk: (modal, component, btn) => {
      component.updateLicenses((value) => {
        if (value.data) {
          modal.close();
          props.allRefresh&&props.allRefresh();
          _this.$flexTabs.refresh();//刷新当前flexTab页面，更新页面上的流程名称
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowLicensesUnSelectList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{batchNo: props.batchNo}}
      scroll={{y:700}}
  />;
}

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

defineExpose(({
  refreshList
}))

</script>
<style lang='less'>

</style>
