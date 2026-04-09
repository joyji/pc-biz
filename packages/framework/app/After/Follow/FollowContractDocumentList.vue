<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import { refreshSignStatus, revockEsign, download } from '@/hooks/useEsignApiHook'
import {EsignRecordList, EsignUpload, ContractPartyList, Message} from '@amix/components'
import { useAppStore } from '@/stores/app'
import dayjs from "dayjs"; //引入日期格式插件
import ContractConfigList from '../../Mid/Contract/Issue/ContractConfigList.vue';
import {onUnmounted} from "vue";//引入
const store = useAppStore()

const activeTabId = store.activeTabId

let insThis = {};
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  followId: String,
  readOnly: Boolean,
  getLesseeName: Function
})

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const state = reactive({})

const formReady = (voList) => {
  insThis.voList = voList;
  //新增、删除、刷新、推送签约、签约撤销、修改签约人、视角切换,放到列表上方；具体文件名称链接、签约方式、签约方配置、预览签约、操作记录按钮，在下面列表中。“
  // 发起岗
  if (!props.readOnly) {
    voList.addButton([{
          name: '新增',
          type: "primary",
          onClick: handleUpload
        }, {
          name: '删除',
          type: "primary",
          selectBind: true,
          onClick: handleDelete
        }, {
          name: "签约方式切换",
          type: "primary",
          selectBind: true,
          onClick: switchSignMethod,
        }, {
          name: '推送签约',
          selectBind: true,
          type: "primary",
          title: '将选择文件对应的包全部推送',
          onClick: handlePushEsign
        }, {
          name: '签约撤销',
          selectBind: true,
          type: "primary",
          title: '将选择文件对应的包全部撤销',
          onClick: handleRevockEsign
        }, {
          name: '刷新签约状态',
          selectBind: true,
          type: "primary",
          onClick: handlerRefresh
        }, {
          name: '签约人信息修改',
          selectBind: true,
          type: "primary",
          onClick: handleModifyContractor
        }, {
          name: '下载',
          selectBind: true,
          type: "primary",
          onClick: handleDownload
        }]
    )
  } else {
    voList.addButton([{
          name: '刷新签约状态',
          selectBind: true,
          onClick: handlerRefresh
        }, {
          name: '下载',
          selectBind: true,
          onClick: handleDownload
        }]
    )
  }

  insThis.voList.setColFixed(['fileName'],'left')
};


/** 新增 */
const handleUpload = () => {
  const esignUploadRef = ref(null)
  _this.$openModal(<EsignUpload
      param={{ followId: props.followId }}
      actionUrl={'/follow/contractData/uploadFile'}
      context={'after'}
      disableOnlineSigning={false}
      showBeforeRent={false}
      // signOrderWithSelect={true}
      ref={esignUploadRef}
      saveCallBack={tableRefresh}
      accept={['.pdf','.doc','.docx']}
  />, {
    title: '新增合同文件',
    defaultButton: true,
    width: '480px',
    operation: 'add',
    userId: null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      esignUploadRef.value.uploadFile();
      modal.close()
    },
    onCancel: (modal, component) => { },
  });
}
/** 删除 */
const handleDelete = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let checkStatus = true;
  selectedRows.forEach((item, index) => {
    if (item.signStatus !== 'INIT'
        && item.signStatus !== 'CANCELED'
        && item.signStatus !== 'FAILED') {
      checkStatus = false;
      return;
    }
  })
  if (!checkStatus) {
    Message.error('仅可对签约状态为“待推送/推送失败/已撤销”的记录进行删除');
    return;
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows).then(res=>{
        insThis.voList.refresh();
      });
    }
  });
}
/** 签约方式切换 */
const switchSignMethod = () => {
  // 签约方式切换方法
  const rows = insThis.voList.getSelectedRows().filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING')
  if (rows && rows.length > 0) {
    _this.$Message.error('签约中、已签约、撤销中的合同文本无法切换签约方式！');
    return;
  }

  const ids = insThis.voList.getSelectedRows().map(x => x.contractDocumentId)
  insThis.voList.invoke('reserveStatus', { ids }).then(res => {
    _this.$Message.info('切换成功');
    insThis.voList.refresh()
  }).catch(err => {
    _this.$Message.info('切换失败');
  })
}
/** 下载 */
const handleDownload = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.lastFileId) {
      fileIdList.push(item.lastFileId);
    }
  })
  const lesseeName = props.getLesseeName();
  download(_this, fileIdList, lesseeName+'.zip', selectedRows[0].lastFileName);
}
/** 刷新签约状态 */
const handlerRefresh = () => {
  const rows = insThis.voList.getSelectedRows();

  const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
  if (noOnlineSignings && noOnlineSignings.length > 0) {
    _this.$Message.error('仅可操作线上签约文件！');
    return;
  }
  const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
  if (signOrders && signOrders.length > 1) {
    _this.$Message.error('仅可选择同一签约顺序文件！');
    return;
  }

  refreshSignStatus(_this, rows[0].contractDocumentId, rows[0].signStatus, tableRefresh);
}
/** 推送签约 */
const handlePushEsign = () => {
  const rows = insThis.voList.getSelectedRows();

  const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
  if (noOnlineSignings && noOnlineSignings.length > 0) {
    _this.$Message.error('仅可操作线上签约文件！');
    return;
  }

  const noCanditions = rows.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING')
  if (noCanditions && noCanditions.length > 0) {
    _this.$Message.error('仅可操作待推送、已撤销、推送失败文件！');
    return;
  }

  const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
  if (signOrders && signOrders.length > 1) {
    _this.$Message.error('仅可选择同一签约顺序文件！');
    return;
  }

  _this.$rest.post('/follow/getSignBatchCount', {
    followId: props.followId,
    contractId: props.contractId,
    signOrder: rows[0].signOrder,
  }, null, 'after').then(res => {
    if (res) {
      _this.$Modal.confirm({
        title: '提示',
        content: '将文件所属批次内[' + res.data + ']个文件全部推送签约，是否确认？',
        onOk: () => {
          _this.$openLoading('推送签约中。。。')
          _this.$rest.post(`/follow/pushSign`, {
            followId: props.followId,
            contractId: props.contractId,
            signOrder: rows[0].signOrder
          }, {}, 'after').then(res => {
            _this.$closeLoading()
            if (res.code === '00000000') {
              _this.$Message.success('推送签约成功！');
              tableRefresh();
            } else {
              _this.$Message.error(res.msg)
            }
          }).catch(error => {
            _this.$closeLoading()
            _this.$Message.error(error.message)
          })
        }
      });
    } else {
      Message.error(res.msg)
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    Message.error(error.message)
  })
}

/** 签约撤销 */
const handleRevockEsign = () => {
  const rows = insThis.voList.getSelectedRows();

  const noOnlineSignings = rows.filter(item => item.onlineSigning === 'N')
  if (noOnlineSignings && noOnlineSignings.length > 0) {
    _this.$Message.error('仅可操作线上签约文件！');
    return;
  }

  const noCanditions = rows.filter(item => item.signStatus === 'INIT' || item.signStatus === 'FAILED' || item.signStatus === 'RECALLING' || item.signStatus === 'CANCELED')
  if (noCanditions && noCanditions.length > 0) {
    _this.$Message.error('仅可操作签约中、签约完成文件！');
    return;
  }

  const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
  if (signOrders && signOrders.length > 1) {
    _this.$Message.error('仅可选择同一签约顺序文件！');
    return;
  }

  const selectedRow = rows[0];
  if (selectedRow.signStatus === 'SIGNING' || selectedRow.signStatus === 'SIGN_COMPLETE') {
    revockEsign(_this, selectedRow.contractDocumentId, selectedRow.signStatus, () => {
      //发送撤销短信
      _this.$rest.post(`/follow/revockEsignCallBack/${props.followId}/${selectedRow.signOrder}`, {}, {}, 'after').then(res1 => {
        if (res1.code === '00000000') {
          tableRefresh();
        } else {
          _this.$Message.error(res1.msg);
        }
      }).catch(error => {
        _this.$Message.error(error.message);
      })
    });
  }
}
/** 修改签约人 */
const handleModifyContractor = () => {
  const rows = insThis.voList.getSelectedRows();
  const row = rows[0];
  if (rows.length > 1) {
    _this.$Message.error('最多选中一条记录！');
    return;
  }
  if (row.signStatus !== "INIT" && row.signStatus !== "CANCELED" && row.signStatus !== "FAILED") {
    _this.$Message.error('只能选择待推送、推送失败或已撤销的数据进行操作。');
    return;
  }

  _this.$openModal(<ContractConfigList contractDocumentId={rows[0].contractDocumentId} type={'edit'} tableRefresh={tableRefresh} flushSameSignerInfo={true}></ContractConfigList>, {
    title: '修改签约人',
    width: '80%',
    defaultButton: true,
    onOk(modal, component, button) {
      modal.close()
    }
  })
}


const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const dataReady = (voList) => {
  insThis.voList = voList;
  let signStatusDic = insThis.voList.getColumnDict("signStatus");

  //#region 字段格式化

  insThis.voList.setColumnWidth(['fileName','lastFileName'],'200px');
  //原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF(record.fileName, record.fileId) }}>{text}</a>
        </AutoTooltip>
    );
  });

  //最新文件
  insThis.voList.setColumnTemplate('lastFileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF(record.lastFileName, record.lastFileId) }}>
            {text}
          </a>
        </AutoTooltip>
    );
  });

  //签约顺序
  insThis.voList.setColumnTemplate('signOrder', (text, record, i) => {
    return record.onlineSigning === 'Y'? text : <div></div>;
  });
  //签约状态
  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });
  // 是否发起过撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
    let val = text === 'Y' ? '是' : '否';
    return h("div", { class: text === 'Y' ? "highLightCell" : '', innerText: val });
  });
  // 客商是否签毕
  insThis.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });
  //签署进度
  insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
    let vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });
  //签署方概览
  insThis.voList.setColumnTemplate("signAs", (text, record, i) => {
    let vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签约人
  insThis.voList.setColumnTemplate("signerName", (text, record, i) => {
    let vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签约人手机号
  insThis.voList.setColumnTemplate("signerPhone", (text, record, i) => {
    let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); //Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //创建时间
  insThis.voList.setColumnTemplate("createdTime", (text, record, i) =>
      dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );

  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
    if (!props.readOnly && record.onlineSigning === 'Y') {
      return (<div>
        <a onClick={() => handleShowSignerList(record)}>签约方配置</a><br />
        <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
        <a onClick={() => handleShowRecord(record)}>操作记录</a><br />
      </div>);
    } else if (!props.readOnly && record.onlineSigning !== 'Y') {
      return (<div>
        <a onClick={() => handleShowRecord(record)}>操作记录</a><br />
        <Upload
            classType={'link'}
            action={`/follow/uploadSignedFileForOffline/${record.contractDocumentId}`}
            onChange={onChangeUploadFile}
            customDocumentSuffix={['.pdf']}
            name="上传"
        ></Upload>
      </div>);
    }  else {
      return (<div>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>);
    }
  });

  //若合同清单中存在除了签约状态为“待推送“/”推送失败/已撤销“外的其他状态时，"是否签署变更账号协议"不可改。
  const datArr = insThis.voList.getData();
  const noCanditions = datArr.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING');
  if (noCanditions && noCanditions.length > 0) {
    props.onChangeContract && props.onChangeContract(false);
  } else {
    props.onChangeContract && props.onChangeContract(true);
  }
  insThis.voList.setColFixed("operation", "right");
};
const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    _this.$Message.info('上传成功');
    insThis.voList.refresh();
  } else if (fileStatus !== 'uploading') {
    _this.$Message.error('上传失败');
  }
}


const previewPDF = (fileName, fileId) => {
  _this.$previewDocument({fileId:fileId,fileName:fileName});
}


let partyListModal = null;//签约方弹层对象
const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}
/** 配置方 */
const handleShowSignerList = (record) => {
  // 调用了签约方配置方法
  let hasCanceled = false;
  let contractId = '';
  partyListModal = _this.$openModal(
      <ContractPartyList
          contractDocumentId={record.contractDocumentId}
          baseFileId={record.baseFileId}
          dataFormId='esign-ESignSignatoryConfigList'
          contractId={contractId}
          closeCallBack={closeSelf} />, {
        title: '签约方配置',
        width: '88%',
        defaultButton: false,
        getContainer: () => document.getElementById(activeTabId),
        footer: [
          <Button key="cancel" disabled={false} loading={false} onClick={() => {
            checkOrganizeStampType(record, () => {
              hasCanceled = true;
              partyListModal && partyListModal.close();
              insThis.voList.refresh();
            });
          }}
          >关闭</Button>
        ],
        onCancel(a, b) {
          if (hasCanceled) return;
          hasCanceled = true;
          // 处理取消按钮的点击事件
          partyListModal && partyListModal.close();
          insThis.voList.refresh();
        }
      })
}
const previewEsignPosition = (record) => {
  let extParam = {}
  if (record.isManualUpload === 'N') {
    const fileType = record.fileName.substring(record.fileName.lastIndexOf('.') + 1);
    const pdfUrl = _this.$rest.getRequestURL(`/follow/contractData/showFile/${record.fileId}/${fileType}`);
    extParam = { pdfUrl }
  } else {
    extParam = { baseFileId: record.lastBaseFileId }
  }
  const info={
    contractDocumentId: record.contractDocumentId,
    context: 'mid',
    isView: true,
    custUpload: record.isManualUpload,//自定义上传文件:Y,否则是根据模板生成
    ...extParam,
    noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

//检查是否存在企业签章
const checkOrganizeStampType = (record, callback) => {
  _this.$rest.post('/esign/checkOrganizeStampType/' + record.contractDocumentId, {}, {}, 'mid').then(res => {
    if (res) {
      if (res.data) {
        callback(record);
      } else {
        _this.$Message.error(res.msg);
        return;
      }
    } else {
      _this.$Message.error('查询数据发生错误')
    }
  }).catch(error => {
    console.log(error.message);
    // 处理异常
    _this.$Message.error('查询数据发生错误')
  })
}

/** 操作记录 */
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
  insThis.voList.refresh();
};
const render = () => {
  return (<DataTable
      dataFormId="esign-FollowContractDocumentList"
      contextPath={'mid'}
      formReady={formReady}
      dataReady={dataReady}
      selectionType='multiple'
      showPagination={false}
      reading={props.readOnly}
      saveMessageEnable={false}
      params={{
        objectId: props.followId
      }}
      pageSize={0}
  />)
}
defineExpose({
  tableRefresh
})
</script>
<style lang="less">
@import url(../../../src/style/esign.less);
</style>