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
  }]);
  // 操作
  !props.readOnly && _this.volist.setColumnTemplate('oper', (text, record, i) => {
    return (
        <div>
          <a onClick={() => down(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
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
  _this.volist.exportExcel(true, '百行接口查询报表.xlsx');
};


// 下载
const down = (record) => {
  const fileIds = ref([])
  debugger
  if (record.bhRelationFileId !== null) {
    fileIds.value.push(record.bhRelationFileId)
  }
  if (record.bhAntiFraudFileId !== null) {
    fileIds.value.push(record.bhAntiFraudFileId)
  }
  if (record.bhBusinessFileId !== null) {
    fileIds.value.push(record.bhBusinessFileId)
  }
  if (record.bhEnterpriseMarkFileId !== null) {
    fileIds.value.push(record.bhEnterpriseMarkFileId)
  }
if (fileIds.value.length ===0) {
  _this.$Message.info('无文件可下载')
  return
}
  const params = {
    fileIds: fileIds.value,
    downloadName: '批量下载.zip',
  }
  _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post', params, {}, 'default', 'config').then(res => {
    _this.$Message.success('下载成功！')
  }).catch(e => {
    _this.$Message.error(e.message || '下载失败！')
  })
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-BhThridPartyReportList"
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
