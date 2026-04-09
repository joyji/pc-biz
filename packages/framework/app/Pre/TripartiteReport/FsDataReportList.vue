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
    icon: 'Icon-Btn-Download-4',
    onClick: () => exportExcel(),
  }]);
  _this.volist.setColumnTemplate('oper', (text, record, i) => {
    return <div>
      <a onClick={() => downLoad(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
    </div>
  });
}

const downLoad = (record) => {
  if (!record.creditLinkFsFileId) {
    _this.$Message.error('法诉信息无数据！')
    return;
  }
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.creditLinkFsFileId}`, 'get' ,undefined,undefined,undefined,'config')
}

const dataReady = (volist) => {
  _this.volist = volist;
}

const exportExcel = () => {
  const allSelctedRows = _this.volist.getAllSelectedRows();
  if (allSelctedRows.length) {
    _this.volist.exportExcel(true, '法诉查询报表' + formatDate(new Date(), 'yyyyMMdd') + '.xlsx', allSelctedRows);
  } else {
    _this.volist.exportExcel(true, '法诉查询报表' + formatDate(new Date(), 'yyyyMMdd') + '.xlsx');
  }
};

const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-fsDataReportList"
        formReady={formReady}
        dataReady={dataReady}
        selectionType="multiple"
        pageSize={20}
        contextPath={'pre'}
    />
  </div>;
}

</script>
<style lang='less'>
</style>
