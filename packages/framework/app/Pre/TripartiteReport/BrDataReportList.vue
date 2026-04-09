<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

import {utils} from '@amix/tools';
import {onUnmounted} from "vue";// 引入

const insThis = {};

// 清理
onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
});

const {formatDate} = utils;

const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  insThis.volist = volist;

  insThis.volist.addButton([{
    name: '导出',
    icon: 'Icon-Btn-Download-4',
    onClick: () => exportExcel(),
  }]);

  // 操作
  insThis.volist.setColumnTemplate('oper', (text, record, i) => {
    return (
        <div>
          <a onClick={() => down(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
        </div>
    )
  });
}

const dataReady = (volist) => {
  insThis.volist = volist;

  insThis.volist.setColumnTemplate('interfaceType', (text, record, index) => {
    return <div style={{width:'100%'}}>{text.replaceAll(',', '|')}</div>
  });
}

const exportExcel = () => {
  const allSelctedRows = insThis.volist.getAllSelectedRows();
  if (allSelctedRows.length) {
    insThis.volist.exportExcel(true, '百融接口查询报表' + formatDate(new Date(), 'yyyyMMdd') + '.xlsx', allSelctedRows);
  } else {
    insThis.volist.exportExcel(true, '百融接口查询报表' + formatDate(new Date(), 'yyyyMMdd') + '.xlsx');
  }

};

// 下载
const down = (record) => {
  _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config');
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-brDataReportList"
        formReady={formReady}
        dataReady={dataReady}
        pageSize={20}
        contextPath={'pre'}
        closeSelection={true}
        nospaces
    />
  </div>;
}

</script>
<style lang='less'>
</style>
