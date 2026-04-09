<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Fieldset, DataTable, Message, EsignUpload, ContractPartyList, Icon } from "@amix/components";
import ContractConfigList from '../../../../Mid/Contract/Issue/ContractConfigList.vue'
import { useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus,fmtSignProgress} from '@/hooks/useEsignHook'
import {download,refreshSignStatus} from'@/hooks/useEsignApiHook';
import { openCustDetailPage,openContractDetailPage } from '@/hooks/useAfterApiHook'
import dayjs from "dayjs";
import { useAppStore } from "@/stores/app";
import SealInfo from "./SealInfo.vue";
import EsignRecordList from "../../../../../../components/src/esign/esignrecordlist";

const store = useAppStore();

const activeTabId = store.activeTabId;

let _this  = getCurrentInstance().proxy;

const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  contractId: String,
  taskDefKey: String,
  indexRefresh: Function
});

const state = reactive({ params: { custId: null, taskId: null, taskNo: null, fileId: null, orderSing: null, onlineSigning: null, taskDefKey: null } ,loading:false});

state.params.custId = props.param.custId;
state.params.taskId = props.param.record.taskId;
state.params.reviewId = props.param.record.reviewId === undefined ? props.param.objectId : props.param.record.reviewId ;
state.params.taskNo = props.param.taskNo;
state.params.procId = props.param.procId;
state.params.taskDefKey = props.param.workflowTask.taskDefKey;

const getComment = () => {
  return state.comment;
}

const baseInfoFormReady = (basevoinfo) => {
  _this.basevoinfo = basevoinfo;
  if(state.params.taskDefKey === 'FileReviewApproveFlow_007'){
    _this.basevoinfo.setValueReadonly('requestReason',true);
  }
}

const baseInfoDataReady = (basevoInfo) => {
  _this.basevoInfo = basevoInfo
}

const contractInfoFormReady = (contractvoInfo) => {
  _this.contractvoInfo = contractvoInfo
  _this.contractvoInfo.setItemTemplate("projNo", (text, record, i) => {
    return <a onClick={() => clickProjName()} >{text} </a>
  });

  _this.contractvoInfo.setItemTemplate("contractNo", (text, record, i) => {
    // 业务合同编号
    return (
      <a
        onClick={() =>
          openContractInfo() }
      >
        {text}
      </a>
    );
  });
  _this.contractvoInfo.setItemTemplate("custName", (text, record, i) => {
    // 客户名称
    return (
      <a
        onClick={() =>
          openEnterpriceReceiverModal()
        }
      >
        {text}
      </a>
    );
  });
}
const openEnterpriceReceiverModal = () => {
  openCustDetailPage(_this, _this.contractvoInfo.getValue('custId'));
}

const openContractInfo = () =>{
  openContractDetailPage(_this,_this.contractvoInfo.getValue('contractId'),1,'N');
}

// 转项目台账
const clickProjName = () => {
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${_this.contractvoInfo.getValue('projNo')}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: _this.contractvoInfo.getValue('projId'),
      projNo:_this.contractvoInfo.getValue('projNo'),
      procId: res,
      workflowTask,
      readOnly: true
    })
  });

}


const saveContractInfo = (row) => {
  _this.$rest.post('/fileReview/saveContractInfo', {
    data: row,
    reviewId: state.params.reviewId
  }, null, 'after').then((res) => {
  })
}

const contractInfoDataReady = (contractvoInfo) => {
  _this.contractvoInfo = contractvoInfo
}

const generateContractAdd = () => {
  openInfoModal("新增合同文件", "add");
}

// 推送签约
const handlerPushSign = () =>{
  const selectedRows = _this.generateContractList.getSelectedRows();
  let contractDocumentIdList = [];
  if (selectedRows.length > 0) {
    // 判断选择的数据都是签上E签宝
    let errorRows = selectedRows.filter(item => item.signingChannel !== 'Esign');
    if (errorRows.length > 0) {
      let errorFileName = errorRows.map((row) => row.fileName);
      _this.$Message.error('['+errorFileName.join(',')+']非线上E签宝的签约方式，不支持推送签约！');
      return;
    }
    let signedStatusErrorRows = selectedRows.filter(item => item.signedStatus != 'CANCELED' && item.signedStatus != 'INIT' && item.signedStatus != 'FAILED');
    if (signedStatusErrorRows.length > 0) {
      let errorFileName = signedStatusErrorRows.map((row) => row.fileName);
      _this.$Message.error('['+errorFileName.join(',')+']只能推送签约状态为待推送/已撤销/推送失败的记录！');
      return;
    }
    contractDocumentIdList = selectedRows.map((row) => row.contractDocumentId);
  } else {
    _this.$Message.error('请勾选一个或多个合同文本进行推送！');
    return;
  }
  _this.$rest.post('/esign/getSignBatchCountExtra', contractDocumentIdList, undefined,'mid').then(res => {
    if (res) {
      _this.$Modal.confirm({
        title: '提示',
        content: '将文件所属批次内[' + res.data + ']个文件全部推送签约，是否确认？',
        onOk: () => {
          pushSign(selectedRows);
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

// 推送签约
const pushSign = (rows) => {
  let signOrderList = rows.map((row) => row.signOrder);
  // 去重
  let uniqueSignOrderList = [...new Set(signOrderList)].sort((a, b) => a - b);
  _this.$openLoading('签约推送中...')
  _this.$rest.post('/esign/pushSignExtra', {
    objectId: rows[0].pushID,
    objectType: rows[0].objectType,
    documentType: rows[0].documentType,
    signOrderList: uniqueSignOrderList
  }, undefined, "mid").then(res => {
    if (res.data) {
      if (res.data.result) {
        _this.$Message.success('电签推送成功！')
      } else {
        _this.$Notify.error('电签推送失败: ' + res.data.msg)
      }
    } else {
      _this.$Notify.error('电签推送失败: ' + res.msg)
    }
    _this.$closeLoading()
    _this.generateContractList.refresh();
  }).catch(error => {
    // 处理异常
    _this.$Message.error(error.message);
    _this.$closeLoading()
  })
}

//签约撤销
const handleRevockEsign = () => {
  const rows = _this.generateContractList.getSelectedRows();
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
  
  let signedStatusErrorRows = rows.filter(item => item.signedStatus != 'SIGNING' && item.signedStatus != 'SIGN_COMPLETE');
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
    _this.generateContractList.refresh();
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

// 下载签约文件
const generateContractDownload = () => {
  let selectedRows = _this.generateContractList.getSelectedRows();
  let fileName = selectedRows[0].fileName;
  let fileIdList = [];
  if (checkTaskShowOldFile()) {
      fileIdList = selectedRows.map((row) => row.oldFileId);
      fileName = selectedRows[0].oldFileName;
  } else {
    fileIdList = selectedRows.map((row) => row.signFileID);
  }
  if (fileIdList.length == 0) {
    _this.$Message.error('当前没有可下载的已签约文件!');
    return;
  }
  download(_this, fileIdList, '租后文件审核' +'-'+_this.contractvoInfo.getValue('custName')+_this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'.zip', fileName);
}

// 下载已签约文件
const handleDownloadSignedFile = () => {
  let selectedRows = _this.generateContractList.getSelectedRows();
  const fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.signedFileId) {
      fileIdList.push(item.signedFileId);
    }
  })
  if (fileIdList.length == 0) {
    _this.$Message.error('当前没有可下载的已签约文件!');
    return;
  }
  download(_this, fileIdList, '租后文件审核' +'-'+_this.contractvoInfo.getValue('custName')+_this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'.zip', selectedRows[0].signedFileName);
}

// 删除签约合同文件
const generateContractDelete = () => {
  debugger
  const records = _this.generateContractList.getSelectedRows();
  let len=records.filter(record=>!(record.signedStatus == 'INIT' || record.signedStatus == 'FAILED' || record.signedStatus == 'CANCELED')).length;
  if(len>0){
    _this.$Message.error('仅允许删除：待推送、推送失败、已撤销的数据!');
    return;
  }

  let len2=records.filter(record=>(record.onlineSigning === 'Y' && record.signedStatus === 'SIGN_COMPLETE') || (record.onlineSigning !== 'Y' && record.signedBaseFileId)).length;
  if(len2>0){
    _this.$Message.error('已上传“已签约文件”，不可删除！');
    return;
  }
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.generateContractList.invoke('deleteDocument', { records:records})
        .then((res) => {
          if (res.code === '00000000') {
            _this.$Message.success('删除成功');
            _this.generateContractList.refresh();
          } else {
            _this.$Message.error('删除失败');
            _this.generateContractList.refresh();
          }
        }).catch((err) => {
          _this.$Message.error(err.message);
        })
    }
  })
}

let modalEntity = null;

const openInfoModal = (title, operation) => {
  const userId = props.param.procId
  const esignUploadRef = ref(null)
  _this.$openModal(
    modalEntity = <EsignUpload param={{ objectId: state.params.reviewId }}
      actionUrl={`/fileReview/uploadFile`}
      context={'after'}
      disableOnlineSigning={false}
      showBeforeRent={false}
      ref={esignUploadRef}
      saveCallBack={saveCallBack}
      onlineSigningWithLock={true}
      accept={['.pdf','.doc','.docx']}
    />, {
    title,
    defaultButton: true,
    width: '480px',
    operation,
    userId: operation === "edit" ? userId : null,
    refresh: tableRefresh,
    onOk: async(modal, component, but) => {
      modalEntity = modal;
      await esignUploadRef.value.uploadFile(false).catch(error => {
        _this.$Message.error(error.message)
      })
    },
    onCancel: (modal, component) => { },
  });
}

// 上传后回调
const saveCallBack = (isSuccess, result, record) => {
  if (isSuccess) {
      if (modalEntity) modalEntity.close(); 
      _this.$closeLoading()
      _this.generateContractList.refresh();
  }
}

const tableRefresh = () => {
  _this.generateContractList.refresh();
}

const generateContractListFormReady = async (generateContractList) => {
  _this.generateContractList = generateContractList;
  if (state.params.taskDefKey === 'FileReviewApproveFlow_007') {
    generateContractList.addButton([
      {
        name: "推送签约",
        onClick: handlerPushSign,
        type: 'primary',
        disabled:props.readOnly
      }, {
        name: "签约撤销",
        onClick: handleRevockEsign,
        type: 'primary',
        disabled:props.readOnly
      },{
        name: "刷新签约状态",
        selectBind: true,
        onClick: handlerRefresh,
        type: 'primary',
        disabled:props.readOnly
      },{
        name: "下载",
        selectBind: true,
        onClick: generateContractDownload
      },{
        name: "下载已签约文件",
        selectBind: true,
        onClick: handleDownloadSignedFile
      }
    ]);
  } else if (state.params.taskDefKey === 'FileReviewApproveFlow_001'){
    generateContractList.addButton([{
        name: "新增",
        type: 'primary',
        onClick: generateContractAdd,
        disabled:props.readOnly
      }, {
        name: "删除",
        type: 'primary',
        selectBind: true,
        onClick: generateContractDelete,
        disabled:props.readOnly
      }, {
        name: "下载",
        selectBind: true,
        onClick: generateContractDownload
      },{
        name: "下载已签约文件",
        selectBind: true,
        onClick: handleDownloadSignedFile
      }
    ]);
  }else{
    generateContractList.addButton([
      {
        name: "下载",
        onClick: generateContractDownload,
      },{
        name: "下载已签约文件",
        selectBind: true,
        onClick: handleDownloadSignedFile
      }
    ]);
  }
  _this.generateContractList.setColFixed('action','right');
  _this.generateContractList.setColFixed(['tplSubclass', 'fileGroup', 'fileName'], 'left');
}

// 刷新签约状态
const handlerRefresh = () => {
    const selectedRows = _this.generateContractList.getSelectedRows();
    refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

const generateContractListDataReady = (generateContractList) => {
  const signStatusDic = _this.generateContractList.getColumnDict('signedStatus');
  _this.generateContractList = generateContractList;
  const data = _this.generateContractList.getData()
  // 签约状态
  let signingChannelDict = _this.generateContractList.getColumnDict('signingChannel')
  _this.generateContractList.setColumnTemplate('signingChannel',(text,item)=>{
    if(!props.readOnly && item.signedStatus !== 'RECALLING' && item.signedStatus !== 'SIGNING' && item.signedStatus !== 'SIGN_COMPLETE'){
      let suffix = item.fileName.substr(item.fileName.lastIndexOf('.'));
      let dict = signingChannelDict;
      if (item.onlineSigning !== 'Y' && suffix.toUpperCase() !== '.PDF') {
        dict = signingChannelDict.filter(item => item.code !== 'Esign');
      }
      return <Select value={text} options={dict} style={{width:'150px'}} onChange={(text)=>{
        _this.generateContractList.invoke('updateOnlineSigning',{...item,signingChannel:text}).then(res =>{
          if(res.code === '00000000'){
            _this.generateContractList.refresh();
            _this.$Message.success('更新签约方式成功！')
          }else{
            _this.generateContractList.refresh();
            _this.$Message.error('更新签约方式失败！')
          }
        }).catch((err) =>{
          _this.$Message.error(err.message || err ||'更新失败')
        })
      }} />
    }else{
      return <Select readOnly={true} value={text} options={signingChannelDict} style={{width:'150px'}}/>
    }
  })
  _this.generateContractList.setColumnTemplate('signedStatus', (text, record, i) => {
    const signStatusName = signStatusDic.filter(it => it.code == record.signedStatus)[0].name;// 取签约状态中文名字
    const vhtml = useFmtSignStatus(record.signedStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });
  
  // 文件名称列样式
  const styleObj = {display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};

  // 签署方概览
  _this.generateContractList.setColumnTemplate("signAs", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 签约人
  _this.generateContractList.setColumnTemplate("signedName", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const vhtml = useFmtSignerName(record.signedName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //签署进度
  _this.generateContractList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.totalSignCount === 0||record.totalCompleteCount===0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
    let vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });
  // 签约人手机号
  _this.generateContractList.setColumnTemplate("telphone", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const vhtml = useFmtSignerPhone(record.telphone, record.onlineSigning, ';', "Y"); // Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 创建时间
  _this.generateContractList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );

  // 是否发起撤销
  _this.generateContractList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });

  // 操作列
  _this.generateContractList.setColumnTemplate("action", (text, record, i) => {
    if (state.params.taskDefKey === 'FileReviewApproveFlow_001' || state.params.taskDefKey === 'FileReviewApproveFlow_007') {
      if (!props.readOnly) {
        // 线上签约
        if (record.signingChannel === 'Esign') {
          if (record.signedStatus === 'RECALLING'  || record.signedStatus === 'SIGNING') {
            return (
              <div>
                <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a>
                <br />
                <a onClick={() => previewSignature(record)}>预览签章</a>
                <br />
                <a onClick={() => handleShowRecord(record)}>操作记录</a>
              </div>
            );
          } else if (record.signedStatus === 'INIT' || record.signedStatus === 'CANCELED' || record.signedStatus === 'FAILED') {
            return (
              <div>
                <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a>
              <br />
                <a onClick={() => contractConfig(record)}>签约方配置</a>
              <br />
                <a onClick={() => previewSignature(record)}>预览签章</a>
              <br />
                <a onClick={() => handleShowRecord(record)}>操作记录</a>
              <br />
              <Upload action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
                onChange={importCallbackSignFile}
                classType={'link'} name={'上传'}
                customDocumentSuffix={['.pdf', '.doc', '.docx']} />
              </div>
            );
          } else {
            return (
              <div>
                <a onClick={() => previewSignature(record)}>预览签章</a>
              <br />
                <a onClick={() => handleShowRecord(record)}>操作记录</a>
              </div>
            );
          }
        } else {
          if (state.params.taskDefKey === 'FileReviewApproveFlow_001') {
            return <Upload
              action={`/fileReview/uploadSignFile/Offline/${record.contractDocumentId}`}
              onChange={importCallback}
              classType={'link'} name={'上传'}
              customDocumentSuffix={['.pdf', '.doc', '.docx']} />
           
          } else {
            return <Upload
              action={`/fileReview/uploadSignFile/Signed/${record.contractDocumentId}`}
              onChange={importCallback}
              classType={'link'} name={'上传已签约文件'}
              customDocumentSuffix={['.pdf', '.doc', '.docx', '.zip']} />
            
          }
        }
      } else {
        if (record.signingChannel === 'Esign') {
          return (
            <div>
              <a onClick={() => previewSignature(record)}>预览签章</a>
            <br />
              <a onClick={() => handleShowRecord(record)}>操作记录</a>
            </div>
          );
        }
      }
    } else {
      if (record.signingChannel === 'Esign') {
        return (
          <div>
            <a onClick={() => previewSignature(record)}>预览签章</a>
          <br />
            <a onClick={() => handleShowRecord(record)}>操作记录</a>
          </div>
        );
      }
    }
  });

  _this.generateContractList.setColumnWidth(['fileName','signFile','signedFileName'], '200px');

  _this.generateContractList.setColumnTemplate("fileName", (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (checkTaskShowOldFile() && record.commentBaseFileId) {
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: record.commentFileId, fileName: text })} title={record.oldFileName}>{record.oldFileName}</a>
          </div>
        )
      } else {
        return (
          <div style={style} >
            <a onClick={() => lookfileName(text, record, i)} title={text}>{text}</a>
          </div>
        );
      }
  });

  
  _this.generateContractList.setColumnTemplate("signedFileName", (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (text) {
      let suffix = text.substr(text.lastIndexOf('.'), 4);
      if (suffix.toUpperCase() !== '.ZIP') {
        let fileId = record.signedFileId ? record.signedFileId : record.signFileID;
        return (
          <div style={style} title={text}>
            <a onClick={() => {
              _this.$previewDocument({ fileId: fileId, fileName: text })
            }}>{text}</a>
          </div>
        );
      }
    }
    return text;
  });

  // 最新文件
  _this.generateContractList.setColumnTemplate("signFile", (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (checkTaskShowOldFile() && record.commentBaseFileId) {
        // 如果是PDF文件没有带批注的文件，则显示最新文件
        let fileId = record.commentFileId;
        if (!fileId) {
          fileId = record.oldFileId;
        }
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: fileId, fileName: text })} title={record.oldFileName}>{record.oldFileName}</a>
          </div>
        )
      } else {
        return <div style={style} title={text}>
          <a onClick={() => looksignFile(record.signFileID, record.signFile)}>{text}</a>
          <span />
        </div>
      }
  });
}

// 检查当前节点是否显示原始文件
const checkTaskShowOldFile = () => {
  if (state.params.taskDefKey === 'FileReviewApproveFlow_003_02' 
      || state.params.taskDefKey === 'FileReviewApproveFlow_003_01' 
      || state.params.taskDefKey === 'FileReviewApproveFlow_003'
      || state.params.taskDefKey === 'FileReviewApproveFlow_002'
      || state.params.taskDefKey === 'FileReviewApproveFlow_001'
      || state.params.taskDefKey === 'FileReviewApproveFlow_004') {
    return true;
  } else {
    return false;
  }
}

const deleteSignFile = (record, fileType) =>{
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.generateContractList.invoke('deleteLastFile',{
        contractDocumentId: record.contractDocumentId,
        fileType: fileType
      }).then(res =>{
      if(res.code === '00000000'){
        _this.generateContractList.refresh();
        _this.$Message.success('删除线下签约文件成功')
      }else{
        _this.generateContractList.refresh();
        _this.$Message.error('删除线下签约文件失败')
      }
    }).catch((err) =>{
      _this.$Message.error(err.message)
    })
    }
  })
}

const importCallback = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success('上传成功')
    _this.generateContractList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error('上传失败')
    _this.generateContractList.refresh()
  }
}


const importCallbackSignFile = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success('上传成功，请检查签约方配置、签章配置是否正确！')
    _this.generateContractList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error('上传失败')
    _this.generateContractList.refresh()
  }
}


const lookfileName = (text, record, i) => {
  _this.$previewDocument({ fileId: record.fileNameID, fileName: text })
}

const looksignFile = ( fileId, fileName) => {
  _this.$previewDocument({ fileId: fileId, fileName: fileName })
}

const contractConfig = (record) => {
  if (record.signStatus === 'CANCELED' && record?.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约方配置');
    return;
  }
  // 调用了签约方配置方法
  openContractConfigModal('签约方配置', 'edit', record)
}

// 预览签章
const previewSignature = (record) => {
  let extParam = {}
  let baseFileId = record.baseFileId;
  if (record.tplNo) {
    const fileNameSplit = record.fileName?.split('.') || []
    const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
    const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
    extParam = { pdfUrl }
  } else {
      extParam = { baseFileId: record.baseFileId }
  }
  baseFileId = record.baseFileId;
  const info= {
      ...extParam,
    contractDocumentId: record.contractDocumentId,// 合同ID
    baseFileId: baseFileId,// 文件baseFileID
    context: 'mid',
    isView: true,// 预览
    custUpload: record.tplNo ? 'N' : 'Y',// 自定义上传文件
    noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

let partyListModal = null;// 签约方弹层对象
const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}

// PDF预览
const previewPDF = (title, baseFileId) => {
  // 框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
}

const handleModifyContractor = (row) => {
  if (row.signedStatus === 'SIGN_COMPLETE') {
    Message.error('已签约的文件不允许修改签约人');
    return;
  }
  if (row.signedStatus === 'CANCELED' && row?.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约人');
    return;
  }

  _this.$openModal(<ContractConfigList contractDocumentId={row.contractDocumentId} type={'edit'} context={'mid'} dataType={'DIY'} flushSameSignerInfo={true}></ContractConfigList>, {
    title: '修改签约人',
    width: '66.4%',
    defaultButton: true,
    onOk(modal, component, button) {
      modal.close();
      _this.generateContractList.refresh();
    }
  })
}

const openContractConfigModal = (title, operation, record, type = 'normal') => {
  let baseFileId = record.baseFileId;
  // if (checkTaskShowOldFile() && record.commentBaseFileId) {
  //   //baseFileId = record.commentBaseFileId;
  // }
  const selectedRows = _this.generateContractList.getSelectedRows()
  const contractDocumentId = record?.contractDocumentId || selectedRows[0]?.contractDocumentId;
  let hasCanceled = false;
  const dataFormId = "esign-ESignSignatoryConfigList";
  const contractId = _this.contractvoInfo.getValue('contractId');
  partyListModal = _this.$openModal(
    <ContractPartyList
      contractDocumentId={contractDocumentId}
      baseFileId={baseFileId}
      dataFormId={dataFormId}
      contractId={contractId}
      closeCallBack={closeSelf} />, {
    title: '签约方配置',
    width: '66.4%',
    defaultButton: false,
    closable: true,
    getContainer: () => document.getElementById(activeTabId),
    footer: [
      <Button
        key="cancel"
        class="contract-btn-ok"
        disabled={false}
        loading={false}
        onClick={() => {
          checkOrganizeStampType(record, () => {
            hasCanceled = true;
            partyListModal && partyListModal.close();
            _this.generateContractList.refresh();
          });
        }}
      >确&nbsp;认</Button>
    ],
  })
}

// 检查是否存在企业签章
const checkOrganizeStampType = (record, callback) => {
  _this.$rest.post('/esign/checkOrganizeStampType/' + record.contractDocumentId, {}, {}, 'mid').then(res => {
    if (res) {
      if (res.data) {
        callback(record);
      } else {
        _this.$Message.error(res.msg);
        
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

const sealApplyAdd = () => {
  openSealInfoModel("新增用印", "add");
}

const sealApplyUpdate = () => {
  const selectRows = _this.opinionvoList.getSelectedRows();
  if (selectRows.length > 1) {
    _this.$Message.error('请选中一条记录进行修改');
    return;
  }
  upDateSealInfoModel("修改用印", "update");
}

const sealApplyDelete = () => {
  const selectRows = _this.opinionvoList.getSelectedRows();
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.opinionvoList.deleteRows(selectRows);
    }
  })
}

const sealApplyGenerateKey = () => {
  let dataList = _this.opinionvoList.getData();
  if (dataList.length == 0) {
    _this.$Message.error("当前没有数据可生成");
    return;
  }
  if (dataList[0].sealCode && dataList[0].sealCode.length > 0) {
    _this.$Message.error("已生成用印密钥，无需重复生成");
    return;
  }
  _this.$openLoading('正在生成用印码...', 2000);
  _this.opinionvoList.invoke('generaSealCode',{reviewId: state.params.reviewId}).then(res =>{
    if(res.code === '00000000'){
      _this.opinionvoList.refresh();
      _this.$closeLoading();
    }
  }).catch(err =>{
    _this.$Message.error('生成用印码失败');
    _this.$closeLoading();
  })
}

const openSealInfoModel = () => {
  _this.$openModal(<SealInfo
    refresh={_this.opinionvoList.refresh}
    reviewId={state.params.reviewId}
  />, {
    title: '新增用印信息',
    defaultButton: true,
    width: '480px',
    onOk: (modal, component, btn) => {
      component.save().then(res =>{
      modal.close(); // 请求成功处理"
      _this.opinionvoList.refresh();
      })
    },
    onCancel: (a, b) => {
    }
  });
}

const upDateSealInfoModel = () => {
  const selectRow = _this.opinionvoList.getSelectedRows();

  _this.$openModal(<SealInfo refresh={_this.opinionvoList.refresh} reviewId={state.params.reviewId} />, {
    updateId: selectRow[0].sealId,
    title: '修改用印信息',
    defaultButton: true,
    width: '480px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component.save().then(res =>{
        if(res){
          _this.opinionvoList.refresh();
          modal.close()  // 请求成功处理"
        }
      })
    },
    onCancel: (a, b) => {
    }
  });
}

const sealApplyListFormReady = async (opinionvoList) => {
  _this.opinionvoList = opinionvoList
  if (state.params.taskDefKey === 'FileReviewApproveFlow_001') {
    opinionvoList.addButton([
      {
        name: "新增",
        onClick: sealApplyAdd,
        disabled:props.readOnly
      }, {
        name: "修改",
        onClick: sealApplyUpdate,
        selectBind:true,
        disabled:props.readOnly
      }, {
        name: "删除",
        onClick: sealApplyDelete,
        selectBind:true,
        disabled:props.readOnly
      }
    ]);
  }else if(state.params.taskDefKey === 'FileReviewApproveFlow_007'){
    opinionvoList.addButton([
     {
        name: "生成用印秘钥",
        onClick: sealApplyGenerateKey,
        disabled:props.readOnly
      }
    ]);
  }
}
const sealApplyListDataReady = (opinionvoList) => {
  _this.opinionvoList = opinionvoList
}

const saveFileReviewDetail = () => {
  _this.basevoinfo.saveData((err, value) => {
    if (!err) {
      _this.basevoinfo.refresh();
      _this.contractvoInfo.saveData((errMsg, value2) => {
        if (!errMsg) {
          _this.$Message.success('保存成功');
          _this.contractvoInfo.refresh();
        }
      }, { procId: state.params.procId });
    }
  }, { procId: state.params.procId });
}

const tempSave =() =>{
 return _this.basevoinfo.saveWithoutValidate();
}

const saveData = () =>{
  return _this.basevoinfo.saveData();
}

const indexRefresh = () =>{
  console.log('触发列表刷新');
  return props.param.indexRefresh && props.param.indexRefresh();
}

const render = () => {
  return (
    <div>
      <Fieldset legend='基本信息'>
        <DetailInfo
          dataFormId="filereview-BaseInfo"
          formReady={baseInfoFormReady}
          dataReady={baseInfoDataReady}
          params={{ reviewId: state.params.reviewId }}
          saveMessageEnable={false}
          contextPath={'after'}
          reading={props.readOnly}
        />
      </Fieldset>

      <Fieldset legend='合同信息'>
        <DetailInfo
          dataFormId="filereview-ContractInfo"
          formReady={contractInfoFormReady}
          dataReady={contractInfoDataReady}
          params={{ reviewId: state.params.reviewId }}
          saveMessageEnable={false}
          contextPath={'after'}
        />
      </Fieldset>

      <Fieldset legend='生成合同'>
        <DataTable
          dataFormId="filereview-GenerateContractList"
          formReady={generateContractListFormReady}
          dataReady={generateContractListDataReady}
          params={{ reviewId: state.params.reviewId }}
          saveMessageEnable={false}
          selectionType={'multiple'}
          contextPath={'after'}
        />
      </Fieldset>

      <Fieldset legend='用印申请'>
        <DataTable
          dataFormId="filereview-SealApplyList"
          formReady={sealApplyListFormReady}
          dataReady={sealApplyListDataReady}
          params={{ reviewId: state.params.reviewId }}
          contextPath={'after'}
          selectionType={'multiple'}
        />
      </Fieldset>
    </div>
  );
}

defineExpose({ 
  getComment,
  saveFileReviewDetail,
  tempSave,
  saveData,
  indexRefresh
})
</script>

<style lang="less">
@import url(../../../../../src/style/esign.less);

.contract-btn-ok{
  background-color: #0f56d5 !important;
  color:#fff !important;
  border: solid 1px #0f56d5 !important;
  border-radius: 3px;
  padding: 4px 12px;
  cursor: pointer;

  &:hover {
    background: #347ae3 !important;
    border-color: #347ae3 !important;
  }
}
</style>
