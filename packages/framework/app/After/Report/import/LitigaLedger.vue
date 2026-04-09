<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {utils } from '@amix/tools';
const {formatDate} = utils;
import { Upload } from '@amix/components';
import {onMounted} from "vue";
import HistImportList from './HistImportList.vue'
const _this = getCurrentInstance().proxy;
const state = reactive({});

var litigaImportId = '';
const adSearchFun = (value)=>{

};

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addTemplate([
    <Upload
        name='导入'
        action={'/lawsuit/uploadRiskCustList'}
        onChange={uploadDataCallback}
        permissionCode={'B546'}
    />])
  _this.voList.addButton([
    {
      name: '导出',
      type: 'primary',
      onClick: exportExcel,
    },
    {
      name: '历史版本数据',
      type: 'primary',
      onClick: downHistory,
    },
    {
      name: '下载模板',
      type: 'primary',
      onClick: downTemplateData,
    }
  ]);


  _this.voList.setColFixed(['idNo', 'litigationPlanNo', 'contractNo'], "left");
}
onMounted(()=>{
  // 查询版本号
  _this.$rest.get('/lawsuit/getLitigaImportVersion', {}).then(res=>{
    litigaImportId = res;
  }).catch(e=>{
    console.log(e);
  });
})

const downTemplateData = () => {
  _this.$rest.download('/lawsuit/downloadTemplate')
}
const tableRefresh = () => {
  _this.voList.refresh();
  _this.$rest.get('/lawsuit/getLitigaImportVersion', {}).then(res=>{
    litigaImportId = res;
  }).catch(e=>{
    console.log(e);
  });
}
const uploadDataCallback = (status, ret) => {
  _this.$openLoading('导入中...')
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.voList.refresh()
    _this.$closeLoading()
    _this.$rest.get('/lawsuit/getLitigaImportVersion', {}).then(res=>{
      litigaImportId = res;
    }).catch(e=>{
      console.log(e);
    });
  }
  if (status === 'error') {
    _this.$Message.error(ret.error.message, 3)
    _this.$closeLoading()
  }
}
const downHistory = () => {
  _this.$openModal(<HistImportList   />, {
    defaultButton: true,
    width: '40%',
    title: '选择版本',
    onOk: (modal, compnent, btn) => {
      // 判断已选数据主体，是否存在勾选的内容中
      let rows = compnent.getSelectedRows();
      if (rows && rows.length ) {
        exportHistExcel(rows[0].id);
      }
      modal.close();
    }
  })
}

const exportExcel = () => {
  if (!litigaImportId) {
    _this.$Message.error('未查询到最新版本！');
    return
  }
  exportHistExcel(litigaImportId);
}

const exportHistExcel = (histId) =>  {
  _this.$openLoading()
  _this.$rest.post(`/lawsuit/exportCollExcel`, {litigaImportId: histId}, null, 'after')
      .then((res) => {
        _this.$closeLoading()
        _this.$Message.info('系统已收到导出请求，请稍后前往右上角“导出中心”下载导出的文件。');
      }).catch((e) => {
    _this.$closeLoading()
    _this.$Message.error(e?.message)
  })
}


const render = () => {
  return (
      <DataTable
          dataFormId="businessreport-LitigationLedger"
          formReady={formReady}
          contextPath="after"
          pageSize={20}
          autoScroll={true}
          hiddenTooltipColumns={'disposalProgress'}
          adSearchFun={adSearchFun}

      />
  )
}

defineExpose({
  tableRefresh
})
</script>
