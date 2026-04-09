<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import { refreshSignStatus, revockEsign, download } from '@/hooks/useEsignApiHook'
import { EsignRecordList, EsignUpload, ContractPartyList } from '@amix/components'
import { useAppStore } from '@/stores/app'
import dayjs from "dayjs"; //引入日期格式插件
import ContractConfigList from '../../../Mid/Contract/Issue/ContractConfigList.vue';
import SupplierHistoryContractList from './SupplierHistoryContractList.vue';


const store = useAppStore()

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
const props = defineProps({
    actionId: String,
    suppCoopSignId: String,
    readOnly: Boolean,
    onChangeContract: Function,
    taskDefKey: String,
    setItemRequired:Function,
    getValue:Function
})

const state = reactive({})

const formReady = (voList) => {
    _this.voList = voList;
    //新增、删除、刷新、推送签约、签约撤销、修改签约人、视角切换,放到列表上方；具体文件名称链接、签约方式、签约方配置、预览签约、操作记录按钮，在下面列表中。“
    // 发起岗
  if (!props.readOnly) {
    if (props.taskDefKey === 'CooperationSignFlow_01' || props.taskDefKey === 'CooperationSignFlow_08') {
      if (props.taskDefKey === 'CooperationSignFlow_01'){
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
        },{
          name: '刷新签约状态',
          selectBind: true,
          type: "primary",
          onClick: handlerRefresh
        },{
          name: '签约人信息修改',
          selectBind: true,
          type: "primary",
          onClick: handleModifyContractor
        }]);
      }else {
        voList.addButton([{
          name: "签约方式切换",
          type: "primary",
          selectBind: true,
          onClick: switchSignMethod,
        },{
          name: '刷新签约状态',
          selectBind: true,
          type: "primary",
          onClick: handlerRefresh
        },{
          name: '签约人信息修改',
          selectBind: true,
          type: "primary",
          onClick: handleModifyContractor
        },{
          name: '推送签约',
          selectBind: true,
          type: "primary",
          title: '将选择文件对应的包全部推送',
          onClick: handlePushEsign
        },{
          name: '签约撤销',
          selectBind: true,
          type: "primary",
          title: '将选择文件对应的包全部撤销',
          onClick: handleRevockEsign
        }]);
      }
      voList.addButton([{
        name: '下载',
        type: "primary",
        onClick: handleDownload
      },{
        name: '查看历史合同',
        type: 'primary',
        onClick: viewHistoryContract
      }]);
    } else {
      voList.addButton([{
            name: '下载',
            onClick: handleDownload
          },{
            name: '查看历史合同',
            type: 'primary',
            onClick: viewHistoryContract
          }]
      )
    }
  } else {
    voList.addButton([{
          name: '下载',
          onClick: handleDownload
        },{
          name: '查看历史合同',
          type: 'primary',
          onClick: viewHistoryContract
        }]
    )
  }
  // voList.addButton([{
  //   name: '推送签约',
  //   selectBind: true,
  //   type: "primary",
  //   title: '将选择文件对应的包全部推送',
  //   onClick: handlePushEsign
  // },{
  //   name: '签约撤销',
  //   selectBind: true,
  //   type: "primary",
  //   title: '将选择文件对应的包全部撤销',
  //   onClick: handleRevockEsign
  // }]);
};


const viewHistoryContract = () => {
  // 查看历史合同
  _this.modal = _this.$openModal(<SupplierHistoryContractList suppCoopSignId = {props.suppCoopSignId} closeModal={()=>_this.modal.close()}/>, {
    defaultButton: true,
    title: '查看历史合同',
    onOk: (modal, component, btn) => {
      modal.close();
    }
  })
}

let modalEntity = null;//新增签约文件 弹层对象

/** 新增 */
const handleUpload = () => {
    const esignUploadRef = ref(null)
    modalEntity = _this.$openModal(<EsignUpload
        param={{ suppCoopSignId: props.suppCoopSignId }}
        actionUrl={'/supp/contract/uploadFile'}
        context={'cust'}
        disableOnlineSigning={false}
        showBeforeRent={false}
        // signOrderWithSelect={true}
        ref={esignUploadRef}
        saveCallBack={saveData}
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
        },
        onCancel: (modal, component) => { },
    });
}

const saveData = () => {
  tableRefresh();
  if (modalEntity) modalEntity.close();
}


/** 删除 */
const handleDelete = () => {
    const selectedRows = _this.voList.getSelectedRows();
    _this.$Modal.confirm({
        title: '删除确认',
        content: '您确定删除吗？删除后数据不可恢复！',
        onOk: () => {
            let checkStatus = true;
            selectedRows.forEach((item, index) => {
                if (item.onlineSigning === 'N') {
                  checkStatus = true;
                  return;
                }
                if (item.signStatus !== 'INIT'
                    && item.signStatus !== 'CANCELED'
                    && item.signStatus !== 'FAILED') {
                    checkStatus = false;
                    return;
                }
            })
            if (!checkStatus) {
              _this.$Message.error('仅可对签约状态为“待推送”的记录进行删除');
                return;
            }

            _this.voList.deleteRows(selectedRows).then(() => {
              _this.voList.refresh();
            });
        }
    });
}
/** 签约方式切换 */
const switchSignMethod = () => {
    // 签约方式切换方法
    const rows = _this.voList.getSelectedRows().filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING')
    if (rows && rows.length > 0) {
        _this.$Message.error('签署中、已签署、撤销中的合同文本无法切换签约方式！');
        return;
    }

    const ids = _this.voList.getSelectedRows().map(x => x.contractDocumentId)
    _this.voList.invoke('reserveStatus', { ids }).then(res => {
        _this.$Message.info('切换成功');
        _this.voList.refresh()
    }).catch(err => {
        _this.$Message.info('切换失败');
    })
}
/** 下载 */
const handleDownload = () => {
  let selectedRows = _this.voList.getSelectedRows();
  if(selectedRows.length === 0) {
    selectedRows=_this.voList.getData()
    const fileIds = selectedRows.map((row) => row.newFileId)
    const params = {
      fileIds,
      downloadName : '供应商合作签约（'+props.getValue('suppName')+'）'+currentDate()+'.zip'
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
  }else if (selectedRows.length === 1){
    _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].newFileId}`, 'get' ,{},{},{},'config');
  }else {
    const fileIds = selectedRows.map((row) => row.newFileId)
    const params = {
      fileIds,
      downloadName : '供应商合作签约（'+props.getValue('suppName')+'）'+currentDate()+'.zip'
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
  }
}

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}


/** 刷新签约状态 */
const handlerRefresh = () => {
    const selectedRows = _this.voList.getSelectedRows();
    refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}
/** 推送签约 */
const handlePushEsign = () => {
    const rows = _this.voList.getSelectedRows();

    const noCanditions = rows.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING'|| item.onlineSigning === 'N')
    if (noCanditions && noCanditions.length > 0) {
        _this.$Message.error('仅可操作待推送、已撤销、推送失败文件！');
        return;
    }

    const signOrders = Array.from(new Set(rows.map(i => i.signOrder)));
    if (signOrders && signOrders.length > 1) {
        _this.$Message.error('仅可选择同一签约顺序文件！');
        return;
    }

  const count = _this.voList.getData().filter((row) => (row.signStatus === 'INIT' || row.signStatus === 'CANCELED'|| row.signStatus === 'FAILED') && row.onlineSigning === 'Y' && rows[0].signOrder);

    _this.$Modal.confirm({
        title: '提示',
        content: '将文件所属批次内[' + count.length + ']个文件全部推送签约，是否确认？',
        onOk: () => {
            _this.$rest.post(`/supp/contract/pushSigning`, {'suppCoopSignId':props.suppCoopSignId,'signOrder' : rows[0].signOrder}, {}, 'cust').then(res => {
              _this.$Message.success('推送签约成功！');
              tableRefresh();
            }).catch(error => {
                _this.$Message.error(error.message)
            })
        }
    });
}

/** 签约撤销 */
const handleRevockEsign = () => {
    const selectedRow = _this.voList.getSelectedRow();

    if (!(selectedRow.signStatus === 'SIGNING' || selectedRow.signStatus === 'SIGN_COMPLETE' || selectedRow.signStatus === 'RECALLING')) {
        _this.$Message.error('仅可操作待推送、已撤销、推送失败文件！');
        return;
    }


    if (selectedRow.signStatus === 'SIGNING' || selectedRow.signStatus === 'SIGN_COMPLETE') {
      cancelSignFlow(_this, selectedRow.contractDocumentId, selectedRow.signStatus, tableRefresh);
    }
}

//签约撤销
const cancelSignFlow = (_this, contractDocumentId, signStatus, callback) => {
  _this.$Modal.confirm({
    title: '撤销签约确认',
    content: '确定撤销合同文件吗？',
    onOk: () => {
      _this.$rest.post('/esign/getSignBatchCount/' + contractDocumentId, {},{},'mid').then(res => {
        if (res) {
          _this.$Modal.confirm({
            title: '提示',
            content: '将文件所属批次内[' + res.data + ']个文件全部撤销，是否确认？',
            onOk: () => {
              _this.$openLoading('签约撤销中。。。')
              _this.$rest.post('/supp/contract/cancelSignFlow', {
                contractDocumentId: contractDocumentId,
                suppCoopSignId: props.suppCoopSignId
              },{},'cust').then(res => {
                if (res && callback) {
                  callback();
                }
                _this.$closeLoading()
              }).catch(error => {
                // 处理异常
                console.log('cancelSignFlow error:', error);
                _this.$closeLoading()
                Message.error(error.message)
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
  });
}

/** 修改签约人 */
const handleModifyContractor = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length === 0){
    return _this.$Message.error('请至少选择一条！');
  }
  if (rows.length > 1){
    return _this.$Message.error('只能选择一条数据！');
  }
    const record = _this.voList.getSelectedRow();
    if (record.signStatus === 'SIGN_COMPLETE') {
        _this.$Message.error('已签约的文件不允许修改签约人');
        return;
    }
    // if (record.signStatus === 'SIGNING') {
    //     _this.$Message.error('签约中的文件不允许修改签约人');
    //     return;
    // }
    if (record.signStatus === 'CANCELED' && record.invalidationStamp === 'Y') {
        _this.$Message.error('已盖作废章的文件不允许修改签约人');
        return;
    }

    _this.$openModal(<ContractConfigList contractDocumentId={record.contractDocumentId} type={'edit'} context={'mid'} flushSameSignerInfo={true} ></ContractConfigList>, {
        title: '修改签约人',
        width: '80%',
        defaultButton: true,
        onOk(modal, component, button) {
          _this.voList.refresh();
          modal.close()
        },
      onCancel() {
        _this.voList.refresh();
      }
    })
}


const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const dataReady = (voList) => {
    _this.voList = voList;
    // setEntEntityRequired();
    let signStatusDic = _this.voList.getColumnDict("signStatus");

    //#region 字段格式化

    _this.voList.setColumnWidth(['fileName','lastFileName'],'200px');
    //原始文件
    _this.voList.setColumnTemplate('fileName', (text, record, i,e) => {
      let style=e && e.width ?{width:e.width}:{};
      style={...styleObj,...style};

        return (
            <AutoTooltip title={text}>
                <a style={style} onClick={() => { previewPDF('在线查看', record,record.baseFileId) }}>{text}</a>
            </AutoTooltip>
        );
    });

    //最新文件
    _this.voList.setColumnTemplate('lastFileName', (text, record, i,e) => {
      let style=e && e.width ?{width:e.width}:{};
      style={...styleObj,...style};

        return (
            <AutoTooltip title={text}>
                <a style={style} onClick={() => { previewPDF('在线查看',record,record.lastBaseFileId) }}>
                    {text}
                </a>
            </AutoTooltip>
        );
    });

    //签约状态
    _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
      let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0]?.name;//取签约状态中文名字
      let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
      return h("div", { class: "signStatus", innerHTML: vhtml });
    });
    // 是否发起过撤销
    _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
        let val = text === 'Y' ? '是' : '否';
        return h("div", { class: text === 'Y' ? "highLightCell" : '', innerText: val });
    });
    // 客商是否签毕
    _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
      if (record.onlineSigning === 'N' && record.lastBaseFileId){
        return '是';
      }else {
        return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
      }
    });
    //签署进度
    _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
        let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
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

    _this.voList.setColumnTemplate('operation', (text, record, i) => {
        if (!props.readOnly && (props.taskDefKey === 'CooperationSignFlow_01')) {
            const canUpload = record.signStatus === 'SIGNING' || record.signStatus === 'SIGN_COMPLETE' || record.signStatus === 'RECALLING';
            //电签 && （tplNo编号为空：自定义上传 || tplNo编号=T202411290022 || hasResolutionSigner合同模板中台配置了指定的签约角色|| 未配置签约角色）都表示可以配置签约方
            return (<div>
              {record.onlineSigning === 'Y' && (!record.tplNo || record.tplNo === 'T202411290022' || record.hasResolutionSigner === 'Y' ) ? <div>
                <a onClick={() => handleShowSignerList(record)}>签约方配置</a><br/></div> : null}
                <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
                <a onClick={() => handleShowRecord(record)}>操作记录</a><br />
                {record.onlineSigning === 'N' &&
                    <Upload
                        classType={'link'}
                        action={`/supp/contract/uploadSignedFileForOffline/${record.contractDocumentId}`}
                        onChange={onChangeUploadFile}
                        name="上传"
                        customDocumentSuffix={['.pdf']}
                    ></Upload>}
            </div>);
        } else {
            return (<div>
                <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
                <a onClick={() => handleShowRecord(record)}>操作记录</a>
            </div>);
        }
    });

    //若合同清单中存在除了签约状态为“待推送“/”推送失败/已撤销“外的其他状态时，"是否签署变更账号协议"不可改。
    const datArr = _this.voList.getData();
    const noCanditions = datArr.filter(item => item.signStatus === 'SIGNING' || item.signStatus === 'SIGN_COMPLETE' || item.signStatus === 'RECALLING');
    if (noCanditions && noCanditions.length > 0) {
        props.onChangeContract && props.onChangeContract(false);
    } else {
        props.onChangeContract && props.onChangeContract(true);
    }

    _this.voList.setColFixed("operation", "right");
};
const onChangeUploadFile = (fileStatus, data) => {
    if (fileStatus === 'done') {
        _this.$Message.info('上传成功');
        _this.voList.refresh();
    } else if (fileStatus !== 'uploading') {
        _this.$Message.error('上传失败');
    }
}

const deleteFile=(contractDocumentId)=>{
  _this.voList.invoke('deleteFile',{contractDocumentId}).then(() => {
    _this.voList.refresh();
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

/** 附件预览 */
const previewPDF = (title,record,previewId) => {
    //框架的预览方式
  const fileNameSplit = record.fileName?.split('.') || []
  const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
  if (fileType === 'pdf'){
    const pdfUrl = _this.$rest.getRequestURL(`/esign/download/${previewId}`, false, 'mid');
    _this.$flexTabs.open(title, "ShowCase/Office/PDFViewerCase", { url: pdfUrl })
  }else {
    _this.$previewDocument({fileId:record.fileId,fileName:record.fileName});
  }
}


let partyListModal = null;//签约方弹层对象
const closeSelf = () => {
    if (partyListModal) {
        partyListModal.close();
    }
}
/** 配置方 */
const handleShowSignerList = (record) => {  
  const isManualUpload = !record.tplNo ? 'Y' : 'N';
  let pdfUrl = null;
  if (isManualUpload === 'N') {
    const fileNameSplit = record.fileName?.split('.') || []
    const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
    pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
  }
    // 调用了签约方配置方法
    let hasCanceled = false;
    let contractId = '';
    partyListModal = _this.$openModal(
        <ContractPartyList
            objectId={record.objectId}
            objectType={record.objectType}
            contractDocumentId={record.contractDocumentId}
            baseFileId={record.baseFileId}
            pdfUrl={pdfUrl}
            custUpload={isManualUpload}
            dataFormId='esign-ESignSignatoryConfigList'
            contractId={contractId}
            closeCallBack={closeSelf}
            reWriteMode={(record.tplNo=='T202411290022' || record.tplNo=='T202501200007')? 5 : 0 }//T202411290022:回购担保决议（决定）（总签）,T202501200007:合作服务协议
            />, {
        title: '签约方配置',
        width: '88%',
        defaultButton: false,
        getContainer: () => document.getElementById(activeTabId),
        footer: [
            <Button key="cancel" disabled={false} loading={false} onClick={() => {
                checkOrganizeStampType(record, () => {
                    hasCanceled = true;
                    partyListModal && partyListModal.close();
                    _this.voList.refresh();
                });
            }}
            >关闭</Button>
        ],
        onCancel(a, b) {
            if (hasCanceled) return;
            hasCanceled = true;
            // 处理取消按钮的点击事件
            partyListModal && partyListModal.close();
            _this.voList.refresh();
        }
    })
}
const previewEsignPosition = (record) => {
  let custUpload = 'Y';
  let extParam = {}
  if (record.createdBy === '系统'){
    // custUpload = 'N';
    custUpload = !record.tplNo ? 'Y' : 'N';
    const fileNameSplit = record.fileName?.split('.') || []
    const fileType = fileNameSplit.length > 0 ? fileNameSplit[fileNameSplit.length-1]:null
    const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
    extParam = { pdfUrl }
  }
    const info = {
        ...extParam,
        contractDocumentId: record.contractDocumentId,//合同ID
        baseFileId: record.baseFileId,//文件baseFileID
        context: 'mid',
        isView: true,//预览
        custUpload: custUpload,//自定义上传文件
        noMenu:true,
        reWriteMode:(record.tplNo=='T202411290022' || record.tplNo=='T202501200007')? 5 : 0  //T202411290022:回购担保决议（决定）（总签）,T202501200007:合作服务协议
    }

    // 调用了预览签章方法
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
  // setEntEntityRequired();
  _this.voList.refresh();
};

const setEntEntityRequired = () => {
  const rows = _this.voList.getData()
  const onlineSigningY = rows.filter(item => item.onlineSigning === 'Y').length;
  const onlineSigningN = rows.filter(item => item.onlineSigning === 'N').length;
  if (onlineSigningY > 0){
    props.setItemRequired('entEntity', true);
  }else {
    props.setItemRequired('entEntity', false);
  }
  // if (onlineSigningN > 0){
  //   props.setItemRequired('signDate', true);
  // }else {
  //   props.setItemRequired('signDate', false);
  // }
}

const render = () => {
    return (<DataTable
        dataFormId="esign-SuppContractDocumentList"
        params={{objectId: props.suppCoopSignId}}
        contextPath={'mid'}
        formReady={formReady}
        dataReady={dataReady}
        selectionType='multiple'
        showPagination={false}
        reading={props.readOnly}
        saveMessageEnable={false}
        pageSize={0}
    />)
}
defineExpose({
    tableRefresh
})
</script>
<style lang="less">
@import url(../../../../src/style/esign.less);
</style>