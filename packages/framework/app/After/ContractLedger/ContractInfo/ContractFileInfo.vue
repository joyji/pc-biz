<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {download} from '@/hooks/useEsignApiHook';
import { useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone } from '@/hooks/useEsignHook';
import { EsignRecordList } from '@amix/components';

const props = defineProps(['param', 'contractApplyId', 'contractStage', 'contractId','custName']);

const _this  = getCurrentInstance().proxy;
let insThis = {}

const styleObj = {display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};
const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: '刷新签约状态',
      type: 'primary',
      onClick: refreshStatus
    },
    {
      name: '下载',
      type: 'primary',
      selectBind: true,
      onClick: downloadFile
    }
  ]);
   // 添加操作列
   const columnDate = {
    title: '操作',
    key: 'operation',
    sortCode: '0285',
    sorter: false,
    render: (text, record, index) => {
      return (
        <div>
          <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
        </div>
      );
    },
  };
  insThis.voList.addColumn(columnDate);
  insThis.voList.setColFixed('operation', 'right');
  insThis.voList.setColFixed(['fileName'],'left')

}

const dataReady = () => {
  insThis.voList.setColumnWidth(['fileName','lastFileName'], '200px');
  // 原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    return <a style={style} onClick={() => showFile(record.fileId, text)}>{text}</a>;
  });
  // 最新文件
  insThis.voList.setColumnTemplate('lastFileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    return <a style={style} onClick={() => showFile(record.lastFileId, text)}>{text}</a>;
  });
  // 签约主体概览
  insThis.voList.setColumnTemplate('signAs', (text, record, i) => {
    const vhtml = useFmtSignAsStatus(record.signAs, 'N');
    return h('div', { class: 'signAs', innerHTML: vhtml });
  });
  // 签约人
  insThis.voList.setColumnTemplate('signerName', (text, record, i) => {
    const vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h('div', { class: 'signAs', innerHTML: vhtml });
  });
  // 签约人手机号
  insThis.voList.setColumnTemplate('signerPhone', (text, record, i) => {
    const vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', 'Y'); // Y :手机号脱敏，N：不脱敏
    return h('div', { class: 'signAs', innerHTML: vhtml });
  });
}


// 预览文件
const showFile = (fileId, fileName) => {
    _this.$previewDocument({ fileId: fileId, fileName: fileName });
};


// 预览签章
const previewEsignPosition = (record) => { 
  let extParam = {}
    if (record.isManualUpload === 'N') {
        const fileNameSplit = record.fileName?.split('.') || []
        const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
        const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
        extParam = { pdfUrl }
    } else {
        extParam = { baseFileId: record.lastBaseFileId }
    }

  const info= {
      contractDocumentId: record.contractDocumentId, // 合同ID
      baseFileId: record.baseFileId, // 文件baseFileID
      context: 'mid',
      isView: true, // 预览
      custUpload: record.isManualUpload, // 自定义上传文件
      ...extParam,
      noMenu:true,
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

// 操作记录
const handleShowRecord = (record) => {
  const dataFormId = "esign-ESignRecordList";
  _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
    contractDocumentId: record.contractDocumentId,
    title: '操作记录',
    width: '66.4%',
    defaultButton: false
  })
}


const previewPDF = (title, baseFileId) => {
  // 框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
}

const getShowFileURI = (fileName, fileId) => {
  const fileNameSplits = fileName.split('.')
  const fileType = fileNameSplits.length >= 1 ? fileNameSplits[fileNameSplits.length - 1] : ''
  return _this.$rest.getRequestURL(
      `/contractIssue/showFile/${fileId}/${fileType}`,false,props.contextPath
  );
}

const refreshStatus = () => {
  const selectedRow = insThis.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$Modal.confirm({
    title: '确认',
    content: '确认刷新合同状态？',
    onOk: () => {
      _this.$rest.post('/contractLedger/refreshSignStatus/'+selectedRow.fileId, {
      }, null, 'after') .then(res => {
        if(res) {
          _this.$Message.success('刷新成功');
        }
        insThis.voList.refresh();
      }).catch(err1 => {
        _this.$Message.error(err1.message);
      });
    },
    onCancel: () => {
    }
  })

}

const downloadFile = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  const fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.lastFileId) {
      fileIdList.push(item.lastFileId);
    }
  })
  download(_this, fileIdList, props.custName + '.zip', selectedRows[0].fileName);
}

const _render = () => {
  return (
    <Fieldset legend="合同文件资料">
      <DataTable
        dataFormId="contractledger-ContractDocumentList"
        formReady={formReady}
        dataReady={dataReady}
        simpleTable={true}
        contextPath="after"
        pageSize={0}
        selectionType='multiple'
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>

<style lang="less" scoped>
:deep(.process_box) {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;

  .all {
    display: inline-block;
    margin-right: 2px;
    width: 145px;
    height: 6px;
    background-color: #eaeefb;
    border-radius: 3px;
    position: relative;
  }

  .sel {
    width: 25%;
    display: inline-block;
    height: 6px;
    position: absolute;
    left: 0;
    top: 0;
    background-color: #1FD286;
    border-radius: 3px;
  }
}

:deep(.spnStatus) {
  //   border-radius: 11px;
  font-weight: 400;
  padding: 2px 8px 3px;

  &.undo {
    color: #eda617;
  }
  &.unSign {
    color: #999;
  }
  &.signing {
    color: #00a1e9;
  }
  &.signed {
    color: #1FD286;
  }
}
:deep(.signAs) {
  .row {
    display: flex;
    justify-content: flex-start;
    align-items: center;
  }
  .spnRole {
    display: inline-flex;
    align-items: center;
    text-align: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    text-align: center;
    background: #fff;
    font-size: 12px;
    text-decoration: underline;
    margin-right: 5px;
  }
  .bg1 {
    border: 1px solid #00a1e9;
    color: #00a1e9;
  }
  .bg2 {
    border: 1px solid #1FD286;
    color: #1FD286;
  }
  .bg3 {
    border: 1px solid #eda617;
    color: #eda617;
  }
  .bg4 {
    border: 1px solid #537dc8;
    color: #537dc8;
  }
}

:deep(.spnViewHistory) {
  color: #003399;
  font-size: 13px;
  cursor: pointer;
}
:deep(.ant-table-cell.ant-table-cell-fix-right) {
  background-color: #fff;
}
</style>
