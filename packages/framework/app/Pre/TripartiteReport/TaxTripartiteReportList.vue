<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {utils} from '@amix/tools';

const {formatDate} = utils;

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
  }
  ]);
  // 操作
  !props.readOnly && _this.volist.setColumnTemplate('oper', (text, record, i) => {
    return (
        <div>
          <a onClick={() => down(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
          <a onClick={() => showFile(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'预览'}</a>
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
  _this.volist.exportExcel(true, '税务查询报表' + '_' + formatDate(new Date(), 'yyyy-MM-dd hh:mm:ss') + '.xlsx');
};
// 下载
const down = (record) => {
  _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config');
}

// 预览文件
const showFile = (record) => {
  _this.$previewDocument({fileId: record.fileId, fileName: '税务信息报告.docx'})
};

const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-TaxThridPartyReportList"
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
