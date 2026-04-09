<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件
import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import {download} from'@/hooks/useEsignApiHook'
import { useAppStore } from '@/stores/app'
import { h } from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
import DiyCancelApplySelectDocumentList from './DiyCancelApplySelectDocumentList';
import SignerList from '../SignerList';

const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
const props = defineProps(["diyCancelApplyId", "taskKey", "readOnly"])

const state = reactive({
  activeTabKey: 'Tab1'
})


onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
  let buttons = [];
  if (!props.readOnly && props.taskKey === '_01') {
    buttons.push({
      name: '新增',
      onClick: handleSelectDocument
    });
    buttons.push({
      name: '删除',
      selectBind: true,
      onClick: handleDelete
    });
    buttons.push({
      name: '签约撤销',
      type:'primary',
      title: '将选择文件对应的包全部撤销',
      onClick: handleRevockEsign
    });
  }

  buttons.push({
    name: '刷新签约状态',
    selectBind: true,
    onClick: handlerRefresh
  });
  buttons.push({
    name: '下载',
    selectBind: true,
    onClick: handleDownload
  });
  voList.addButton(buttons);

  _this.voList.setColFixed(["operation"], "right");
  _this.voList.setColFixed(["fileName"], "left");

};



//签约撤销
const handleRevockEsign = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length === 0) {
    _this.$Message.error('请勾选一个或多个合同文本进行撤销');
    return;
  }
  // 判断选择的数据都是签上E签宝
  let errorRows = rows.filter(item => item.onlineSigning !== 'Y');
  if (errorRows.length > 0) {
    _this.$Message.error('只能对线上签约且签约状态为签约中/已签约的合同进行签约撤销');
    return;
  }
  
  let signedStatusErrorRows = rows.filter(item => item.signStatus != 'SIGNING' && item.signStatus != 'SIGN_COMPLETE');
  if (signedStatusErrorRows.length > 0) {
    _this.$Message.error('只能对线上签约且签约状态为签约中/已签约的合同进行签约撤销');
    return;
  }

  let signOrderList = [];
  let contractDocumentIdList = [];
  rows.forEach((row, index) => {
    if(!signOrderList.contains(row.signOrder)){
      contractDocumentIdList.push(row.contractDocumentId);
      signOrderList.push(row.signOrder);
    }
  })
  revockEsignExtra(_this, contractDocumentIdList, ()=>{
    _this.voList.refresh();
  })
}



// 签约撤销
const revockEsignExtra = (_this, contractDocumentIdList, callback) => {
    _this.$Modal.confirm({
        title: '撤销签约确认',
        content: '确定撤销合同文件吗？',
        onOk: () => {
            _this.$rest.post('/esign/getSignBatchCountExtra', contractDocumentIdList,{},'mid').then(res => {
                if (res) {
                    _this.$Modal.confirm({
                        title: '提示',
                        content: '将文件所属批次内[' + res.data + ']个文件全部撤销，是否确认？',
                        onOk: () => {
                            _this.$openLoading('签约撤销中...')
                            _this.$rest.post('/esign/cancelSignFlowExtra', {
                                contractDocumentIdList:contractDocumentIdList
                            },{},'mid').then(res => {
                                if (res && callback) {
                                    if (res.code === '00000000') {
                                        callback();
                                    } else {
                                      _this.$Message.error(res.msg);
                                    }
                                }
                                _this.$closeLoading()
                            }).catch(error => {
                                // 处理异常
                                console.log('cancelSignFlow error:', error);
                                _this.$closeLoading()
                                _this.$Message.error(error.message)
                            })
                        }
                    });
                } else {
                  _this.$Message.error(res.msg)
                }
            }).catch(error => {
                // 处理异常
                console.log(error);
                _this.$Message.error(error.message)
            })
        }
    });
}

// 选择撤销文件
const handleSelectDocument = () => {
  _this.$openModal(<DiyCancelApplySelectDocumentList />, {
    title: '选择撤销文件',
    width: '88%',
    defaultButton: true,
    diyCancelApplyId: props.diyCancelApplyId,
    onOk: (modal, component, btn) => {
      let constractDocumentId = component.getSelectedDocument();
      if (constractDocumentId) {
        checkCancelDocument(constractDocumentId, modal);
      }
    }
  })
}

// 保存选择的撤销文件
const checkCancelDocument = (constractDocumentId, openModal) => {
  _this.$rest.post('/esign/getSignBatchCount/' + constractDocumentId, {},undefined,"mid")
    .then(res => {
      if (res) {
        Modal.confirm({
          title: '提示',
          content: '将文件所属批次内[' + res.data + ']个文件全部选择，是否确认？',
          onOk: () => {
            let rows = [
              {
                diyCancelApplyId: props.diyCancelApplyId,
                contractDocumentId: constractDocumentId
              }
            ];
            _this.voList.saveData(rows).then((res) => {
              tableRefresh();
              openModal.close();
            });
          }
        })
      } else {
        Message.error('查询数据发生错误')
      }
    }).catch(error => {
      // 处理异常
      console.log(error);
      Message.error(error.message)
    })
}

// 刷新签约状态
const handlerRefresh = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length == 0) {
    Message.error('请选择需要刷新的数据');
    return;
  }
  if (selectedRows.length > 1) {
    Message.error('只能选择一行数据进行操作');
    return;
  }
  // if (selectedRows[0].signStatus === 'INIT' || selectedRows[0].signStatus === 'CANCELED' || selectedRows[0].signStatus === 'FAILED') {
  //   Message.error('仅已推送签约状态的数据可推送签约');
  //   return;
  // }
  Modal.confirm({
    title: '提示',
    content: '确定刷新签约状态吗?',
    onOk: () => {
      _this.$rest.get('/esign/refreshSignStatus/' + selectedRows[0].contractDocumentId, {},undefined,"mid")
        .then(res => {
          if (res) {
            Message.success('刷新成功');
            tableRefresh();
          } else {
            Message.success('刷新失败');
          }
        })
        .catch(error => {
          // 处理异常
          Message.error(error.message);
        })
    }
  })
}

//删除
const handleDelete = () => {
  const rows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.voList.deleteRows(rows).then(res => {
        if (res) {
          _this.voList.refresh();
        }
      })
    }
  });
}

//签约撤销
const revockEsign = () => {
  const row = _this.voList.getSelectedRows()[0];
  if (row.signStatus !== 'SIGNING' && row.signStatus !== 'SIGN_COMPLETE') {
    Message.error('当前状态下不允许撤销签约');
    return;
  }
  _this.$Modal.confirm({
    title: '撤销签约确认',
    content: '确定要撤销该签约合同？',
    onOk: () => {
      _this.$rest.post('/esign/cancelSignFlow', {
        contractDocumentId: row.contractDocumentId
      },undefined,"mid").then(res => {
        if (res) {
          tableRefresh();
        }
      })
        .catch(error => {
          // 处理异常
          console.log('cancelSignFlow error:', error);
          Message.error(error.message)
        })
    }
  });
}

//下载
const handleDownload = () => {
  const selectedRows = _this.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.fileId) {
      fileIdList.push(item.fileId);
    }
  })
  _this.$rest.post('/esign/diy/getKeywordNameByDocumentId/' + selectedRows[0].contractDocumentId, {},undefined,"mid").then(res => {
    if (res) {
      download(_this, fileIdList, res.data + '.zip', selectedRows[0].lastFileName);
    } else {
      _this.$Message.error('获取关键字信息发生错误')
    }
  })
    .catch(error => {
      // 处理异常
      console.log('getKeywordNameByDocumentId error:', error);
      Message.error(error.message)
    })
}


const previewPDF = (title, baseFileId) => {
  //框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
  //组件预览方式
  // const pdfUrl = config.baseUrl + `mid/esign/download/${baseFileId}`;
  // _this.$flexTabs.open(title, "Mid/ESign/PreviewPdf", { pdfUrl: pdfUrl })
}

const dataReady = (voList) => {
  _this.voList = voList;
  let signStatusDic = _this.voList.getColumnDict("signStatus");
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => handleShowRecord(record)}>操作记录</a>
    </div>;
  });

  //#region 字段格式化
  //签约方式
  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    return text === 'Y' ? '线上' : '线下';
  });

  //原始文件
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.baseFileId) }}>{record.fileName}</a>
  });

  //最新文件
  _this.voList.setColumnTemplate('lastFileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>{record.lastFileName}</a>
  });

  //签约状态
  _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });

  // 是否发起撤销
  _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });

  // 客商是否签毕
  _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });

  //签署进度
  _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.thirdCompleteCount / record.thirdSignCount);
    let vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });

  //签署方概览
  _this.voList.setColumnTemplate("signAs", (text, record, i) => {
    let vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });

  //签约人
  _this.voList.setColumnTemplate("signerName", (text, record, i) => {
    let vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });

  //签约人手机号
  _this.voList.setColumnTemplate("signerPhone", (text, record, i) => {
    let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); //Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });

  //创建时间 
  _this.voList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );

  //#endregion

};

let partyListModal = null;//签约方弹层对象
const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}
//签约方配置列表
const handleShowSignerList = (record) => {
  let dataFormId = "esign-ESignSignatoryConfigList";
  partyListModal = _this.$openModal(<ContractPartyList contractDocumentId={record.contractDocumentId} baseFileId={record.baseFileId} dataFormId={dataFormId} closeCallBack={closeSelf} />, {
    title: '签约方配置',
    width: '88%',
    defaultButton: false,
    getContainer: () => document.getElementById(activeTabId),
    footer: [
      <Button
        key="cancel"
        disabled={false}
        loading={false}
        onClick={() => {
          partyListModal && partyListModal.close();
        }}
      >关闭</Button>
    ]
  })
}
//预览签章
const previewEsignPosition = (record) => {
  const info={
      contractDocumentId: record.contractDocumentId,//合同ID
      baseFileId: record.baseFileId,//文件baseFileID
      context: 'mid',
      isView: true,//预览
      custUpload: 'Y',//自定义上传文件
      noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

//操作记录
const handleShowRecord = (record) => {
  let dataFormId = "esign-ESignRecordList";
  _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
    contractDocumentId: record.contractDocumentId,
    title: '操作记录',
    width: '88%',
    defaultButton: false
  })
}

const tableRefresh = () => {
  _this.voList.refresh();
};

const onTabChange = (key) => {
  state.activeTabKey = key
}
//TODO:签署方视角对接真实列表
const render = () => {
  return (
    <div class={`${_prefix}-custTable`}>

      <div class={`${_prefix}-custTabs`} >
        <div class={`${_prefix}-tabBox`}>
          <span class={state.activeTabKey == 'Tab1' ? 'active' : ''} onClick={() => onTabChange('Tab1')}>文件视角</span>
          <span class={state.activeTabKey == 'Tab2' ? 'active' : ''} onClick={() => onTabChange('Tab2')}>签署方视角</span>
        </div>
      </div>
      {state.activeTabKey == 'Tab1' ?
        <DataTable
          ref={instance => _this.establish = instance}
          dataFormId="esign-DiyCancelDocumentList"
          formReady={formReady}
          contextPath="mid"
          dataReady={dataReady}
          selectionType='multiple'
          params={{ diyCancelApplyId: props.diyCancelApplyId }}
        />
        :
        <SignerList objectId={props.diyCancelApplyId} objectType={"DIY"} dataSource={'diyCancel'} style={{ paddingTop: '45px' }}></SignerList>
      }
    </div>
  )
}
</script>

<style lang="less">
@import url(../../../../src/style/esign.less);
</style>