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
  }, {
    name: "批量下载",
    type: "primary",
    onClick: batchDownload
  }, {
    name: '初始化中登数据报表',
    permissionCode: 'B555',
    icon: 'Icon-Btn-Download-4',
    onClick: () => initZdReport(),
  }]);
  _this.volist.setColumnTemplate('oper', (text, record, i) => {
    return <div>
      <Button onClick={() => downLoadZip(record)}>{'下载登记附件'}</Button>
      <Button onClick={() => dowmloadZd(record)}>{'下载登记证明'}</Button>
    </div>
  });

}

const downLoadZip = (record) => {
//调用登记证明详情
  _this.volist.invoke('queryForZDByRegisterZip', {data: record})
      .then((result) => {
        _this.volist.refresh()
        //调接口查询成功后 下载minio上文件（桶）
        let fileName = props.param.projNo + '-' + props.param.projName + '-登记文件.zip'
        let procDefKey = record.objectType
        const customerName = record.customerName
        const projNo = record.projNo
        const contractNo = record.contractNo
        const projName = record.projName
        if (contractNo !== null && contractNo !== undefined) {
          fileName = record.contractNo + '-' + record.custName + '-登记文件.zip';
        } else {
          fileName = record.projNo + '-' + record.projName + '-登记文件.zip'
        }
        _this.$rest.download(`/file/opr/downloadFileByFileId/${result.fileZipId}`, 'get', {filename: fileName}, undefined, undefined, 'config')
      }).catch((error) => {
    _this.$closeLoading()
    _this.$Modal.info({
      content: error.message
    })
  })
}

const dowmloadZd = (record) => {
  //调用登记证明详情
  _this.volist.invoke('queryForZDByRegisterNo', {data: record})
      .then((result) => {
        _this.volist.refresh()
        //调接口查询成功后 下载minio上文件（桶）
        _this.$rest.download(`/file/opr/downloadFileByFileId/${result.fileId}`, 'get', {filename: record.customerName + '-' + record.registerNo + '-' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '-' + '登记证明.pdf'}, undefined, undefined, 'config')
      }).catch((error) => {
    _this.$closeLoading()
    _this.$Modal.info({
      content: error.message
    })
  })

}

const initZdReport = () => {
  _this.$openLoading('初始化中...');
  _this.$rest.post('/thirdPartyReport/initZdReport').then(() => {
    _this.$closeLoading()
    _this.volist.refresh()
  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error(e.message);
  });
}

const dataReady = (volist) => {
  _this.volist = volist;
}
/**
 * 导出Excel
 */
const exportExcel = () => {
  const allSelctedRows = _this.volist.getAllSelectedRows();
  if (allSelctedRows.length) {
    _this.volist.exportExcel(true, '中登查询记录_' + formatDate(new Date(), 'yyyy-MM-dd hh:mm:ss') + '.xlsx', allSelctedRows);
  } else {
    _this.volist.exportExcel(true, '中登查询记录_' + formatDate(new Date(), 'yyyy-MM-dd hh:mm:ss') + '.xlsx');
  }
};


const batchDownload = (e, setArg) => {
  let selectedRow = _this.volist.getSelectedRows();

  if (!selectedRow || selectedRow.length === 0) {
    _this.$Message.warn('请选择要操作的数据')
    return
  }


  //调用获取文件名
  _this.volist.invoke('getFileNameZD', {
    data: selectedRow,
  }).then((value) => {
    if (!value) {
      _this.$Message.warn('中登文件为空请先获取')
      return;
    }
    const params = {
      fileIds: value.fileIds,
      downloadName: value.downloadName,
      fileNames: value.fileNames
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post', params, {}, 'default', 'config').then(res => {
      _this.$Message.success('下载成功！')
    }).catch(e => {
      _this.$Message.error(e.message || '下载失败！')
    })

  })

}
const render = () => {
  return <div>
    <DataTable
        dataFormId="riskinfo-zdDataReportList"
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
//@import "./style/index.less";
</style>
