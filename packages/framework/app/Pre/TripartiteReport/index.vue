<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['param'])
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};


const formReady = (volist) => {
  _this.volist = volist;


  _this.volist.addButton([{
    name: '导出',
    // permissionCode: 'B504',
    icon: 'Icon-Btn-Download-4',
    onClick: () => exportExcel(),
  },{
    name: '初始化三方数据报表',
    permissionCode: 'B550',
    icon: 'Icon-Btn-Download-4',
    onClick: () => initThirdPartyReport(),
  }]);
  // 操作
  !props.readOnly && _this.volist.setColumnTemplate('oper', (text, record, i) => {
    return (
        <div>
          <a onClick={() => down(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
          <a onClick={() => previewPDF(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'预览'}</a>
        </div>
    )
  });

}

const dataReady = (volist) => {
  _this.volist = volist;
}
/**
 * 导出Excel
 */
const exportExcel = () => {
  _this.volist.exportExcel(true, '朴道贷前信息查询报表.xlsx');
};
// 文件预览
const previewPDF = (record) => {
  // 框架的预览方式
  _this.$previewDocument({fileId: record.pdFileId, fileName: record.pdFileName});
}

// 下载
const down = (record) => {
  _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.pdFileId}`, 'get', undefined, undefined, undefined, 'config');
}

const initThirdPartyReport = () =>{
  _this.$openLoading('初始化中...');
  _this.$rest.post('/thirdPartyReport/initThirdPartyReport').then(() => {
    _this.$closeLoading()
    _this.volist.refresh()
  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error(e.message);
  });
}
const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-PdThridPartyReportList"
        formReady={formReady}
        dataReady={dataReady}
        nospaces
        shouldGetMeta={false}
        pageSize={20}
        closeSelection={true}
        contextPath={'pre'}
    />
  </div>;

}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
