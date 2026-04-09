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
      name: '批量修改',
      type: 'primary',
      onClick: changeAll
    }]);
  }
}
const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'120px'};
const dataReady = (volist) =>{
  insThis.volist = volist;
  insThis.volist.setColumnWidth(['fileName'],'120px');
  insThis.volist.setColumnWidth(['licenseNo'],'200px');
  insThis.volist.setColumnWidth(['licenseApproveDate','licenseExpiryDate','licenseReceivedDate','bizDirectionSegmentation'], '100px');
  insThis.volist.setColumnTemplate("fileName", (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return <div style={{display:"flex",justifyContent:"flex-start"}}><a style={style} onClick={() => showFile(record)}>{text}</a>&nbsp;
      <Icon type='gy-download' onClick={() => downloadFile(record)}/></div>;
  });

  insThis.volist.setColFixed(['contractNo','custName'])
}

const deleteFile = (record) => {
  insThis.volist.deleteRow(record).then((res) => {
    props.allRefresh && props.allRefresh();
  });

}

const downloadFile = (record) => {
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,{},{},{},'config');

}

//阅览展示
const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
}

const changeAll = () =>{
  let rows = insThis.volist.getSelectedRows();

  _this.$openModal(<FollowLicensesCustTab isSelected={true} selectedRows ={rows} batchNo ={props.batchNo} />, {
    title: '批量修改',
    defaultButton: true,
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

const refreshList = () =>{
  insThis.volist.refresh()
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowLicensesSelectedList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{batchNo: props.batchNo}}
      scroll={{y:700}}
      selectionType="multiple"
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
