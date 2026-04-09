<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook';
import dayjs from 'dayjs'; // 引入日期格式插件
import { EsignRecordList, Message, EsignUpload, ContractPartyList, InputNumber } from '@amix/components';
import { h } from 'vue';
import ContractConfigList from './../../../../Mid/Contract/Issue/ContractConfigList.vue';
import { download } from'@/hooks/useEsignApiHook';
import { useAppStore } from '@/stores/app';

const { _prefix } = inject('GLOBAL_CONFIG', {});

let modalEntity = null; // 新增签约文件 弹层对象

let signOrder = 1;

const esignUploadRef = ref();

const _this = getCurrentInstance().proxy;

const viewPdfTaskIdArray = ['ContractAssetChange15','ContractAssetChange16','ContractAssetChange17']; 

const insThis = {};

const store = useAppStore();

const activeTabId = store.activeTabId;

const props = defineProps(['flowId', 'contractId', 'readOnly', 'refresh', 'baseInfoRef', 'param', 'isHistTaskPage','changeContent']);
const viewPdfFlag = viewPdfTaskIdArray.includes(props.param.workflowTask.taskDefKey);


const styleObj={display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};

const state = reactive({});

let partyListModal = null;// 签约方弹层对象

const formReady = async (voList) => {
  insThis.voList = voList;
  const taskDefKey = props.param.workflowTask.taskDefKey;
  !props.isHistTaskPage && ['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey) && insThis.voList.addButton([{
    name: '新增',
    onClick: handleUpload,
  }, {
    name: '删除',
    selectBind: true,
    onClick: handleDelete,
  }]);
  !props.isHistTaskPage && ['ContractAssetChange15'].includes(taskDefKey) && insThis.voList.addButton([{
    name: '推送签约',
    type: 'primary',
    title:'将选择文件对应的包全部推送',
    onClick: handlePushEsign,
  }]);
  !props.isHistTaskPage && ['ContractAssetChange01', 'ContractAssetChange15'].includes(taskDefKey) && insThis.voList.addButton([{
    name: '签约撤销',
    title:'将选择文件对应的包全部撤销',
    onClick: handleRevockEsign,
  }]);
  ['ContractAssetChange15', 'ContractAssetChange16'].includes(taskDefKey) && insThis.voList.addButton([{
    name: "下载已签约文件",
    selectBind: true,
    onClick: handleDownloadSignedFile,
  }]);
  insThis.voList.addButton([{
    name: '下载',
    selectBind: true,
    onClick: downloadFiles,
  }]);
  // 固定列
  insThis.voList.setColFixed(['operation'], 'right');
  insThis.voList.setColFixed(['tplSubclass', 'tplName', 'fileName'], 'left');
}

const dataReady = () => {
  const taskDefKey = props.param.workflowTask.taskDefKey;
  // 取字典数据
  const signStatusDic = insThis.voList.getColumnDict("signStatus");
  const onlineSigningDic = insThis.voList.getColumnDict('onlineSigning');

  // 操作
  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
    return !props.isHistTaskPage ? (
      <div class="contract-operation">
        {
          // 签约通道为【线上-e签宝】，展示  E签宝签约，且合同的【签约状态】为“待推送”、“推送失败”、“已撤销”的可以修改签约人、配置签章，其他的状态不可修改
          (['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey) && record.onlineSigning === 'Y' &&
            ['INIT', 'FAILED', 'CANCELED'].includes(record.signStatus)
          ) ? 
          <>
          <a onClick={() => handleSignerInfo(record)}>修改签约人信息</a>
          { record.tplNo ? null : <a onClick={() => contractConfig(record)}>签约方配置</a> }
          </> : null
        }
        {
          // 【15-发起人节点】时，【E签宝签约】且【签约状态为 撤销中、签约中、待推送、推送失败、已撤销 】的合同文本需 增加展示 【修改签约人信息】按钮
          (['ContractAssetChange15'].includes(taskDefKey) && record.onlineSigning === 'Y' &&
            ['RECALLING', 'SIGNING', 'INIT', 'FAILED', 'CANCELED'].includes(record.signStatus)
          ) ? 
          <>
          <a onClick={() => handleSignerInfo(record)}>修改签约人信息</a>
          </> : null
        }
        { 
          // 若签约通道为【线上-契约锁】、【线下】，展示该按钮
          ['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey) && record.onlineSigning !== 'Y' ?
            <Upload
              action={`/esign/uploadFile/${record.contractDocumentId}`} contextPath={'mid'}
              onChange={importCallback} class="contract-upload"
              classType={'link'} name={'上传'}
              customDocumentSuffix={['.pdf', '.doc', '.docx']} /> : null
        }
        { 
          // 若签约通道为【线上-契约锁】、【线上】，展示该按钮
          ['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey) && record.onlineSigning === 'Y' ?
            <Upload
              action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
              onChange={importCallbackSignFile} class="contract-upload"
              classType={'link'} name={'上传'}
              customDocumentSuffix={['.pdf', '.doc', '.docx']} /> : null
        }
        {
          ['ContractAssetChange15', 'ContractAssetChange16', 'ContractAssetChange17'].includes(taskDefKey) && record.onlineSigning !== 'Y' ?
          <Upload
            action={`/esign/uploadSignedFile/${record.contractDocumentId}`} contextPath={'mid'}
            onChange={importCallback} class="contract-upload"
            classType={'link'} name={'上传已签约文件'}
            customDocumentSuffix={['.pdf', '.doc', '.docx', '.zip']} /> : null
        }
        {
          // 全部节点，E签宝签约时，展示【预览签章】、【操作记录】按钮
          record.onlineSigning === 'Y' ?
          <>
          <a onClick={() => previewSignature(record)}>预览签章</a>
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
          </>  : null
        }
      </div>
    ) : (
      <div class="contract-operation">
        {
          // 全部节点，E签宝签约时，展示【预览签章】、【操作记录】按钮
          record.onlineSigning === 'Y' ?
          <>
          <a onClick={() => previewSignature(record)}>预览签章</a>
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
          </>  : null
        }
      </div>
    )
  });

  // #region 字段格式化
  // 签约方式
  insThis.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    let dict = onlineSigningDic;
    if(!onlineSigningDic || onlineSigningDic.length===0) return '-';
    let readOnlyFlag = 'Y';
    if (props.isHistTaskPage) {
      // 历史页面都只读
      readOnlyFlag = 'N';
    } else if (record.signStatus === 'RECALLING' || record.signStatus === 'SIGNING' || record.signStatus === 'SIGN_COMPLETE') {
      readOnlyFlag = 'N';
    } else if (props.readOnly && taskDefKey !== 'ContractAssetChange15') {
      readOnlyFlag = 'N';
    }
    const suffix = record.fileName.substr(record.fileName.lastIndexOf('.'), 4);
    if ((record.onlineSigning !== 'Y' && suffix.toUpperCase() !== '.PDF') || (record.onlineSigning !== 'Y' && taskDefKey == 'ContractAssetChange15')) {
      dict = onlineSigningDic.filter(item => item.code !== 'Y');
    }
    const vhtml=useFmtOnlineSigning(record.onlineSigning, dict, readOnlyFlag);
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml ,onChange:(e,value)=>handleChangeOnlineSign(e,value,i, record)});;
  });

  insThis.voList.setColumnWidth(['fileName','lastFileName','signedFileName'], '200px');

  // 原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if(viewPdfFlag){
      return (
          <AutoTooltip title={text}>
            <a style={style} onClick={() => {previewPDF(record.fileName, record.fileId) }}>{text}</a>
          </AutoTooltip>
      );
    }else{
      let fName = record.oldFileName;
      let fId = record.oldFileId;
      if (record.commentFileId) {
        fName = record.fileName;
        fId = record.commentFileId;
      }
      return (
          <AutoTooltip title={record.oldFileName}>
            <a style={style} onClick={() => {previewPDF(fName, fId) }}>{record.oldFileName}</a>
          </AutoTooltip>
      );
    }
  });

  // 最新文件
  insThis.voList.setColumnTemplate('lastFileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if(viewPdfFlag){
      return (
          <AutoTooltip title={text}>
            <a style={style} onClick={() => { previewPDF(record.lastFileName, record.lastFileId) }}>
              {text}
            </a>
          </AutoTooltip>
      );
    }else{
      let fName = record.oldFileName;
      let fId = record.oldFileId;
      if (record.commentFileId) {
        fName = record.fileName;
        fId = record.commentFileId;
      }
      return (
          <AutoTooltip title={record.oldFileName}>
            <a style={style} onClick={() => {previewPDF(fName, fId) }}>{record.oldFileName}</a>
          </AutoTooltip>
      );
    }
  });

  // 已签约文件 signedFileName
  insThis.voList.setColumnTemplate("signedFileName", (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (record.onlineSigning === 'Y' && record.signStatus === 'SIGN_COMPLETE') {
      text = record.lastFileName;
    }
    if (text) {
      const suffix = text.substr(text.lastIndexOf('.'), 4);
      if (suffix.toUpperCase() !== '.ZIP') {
        const fileId = record.signedFileId ? record.signedFileId : record.lastFileId;
        return (
          <div style={style} title={text}>
            <a onClick={() => {
              _this.$previewDocument({ fileId, fileName: text })
            }}>{text}</a>
          </div>
        );
      }
    }
    return text;
  });

  // 签约状态
  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if(!signStatusDic || signStatusDic.length===0) return '-'
    const signStatusName = signStatusDic.filter(it => it.code === record.signStatus)[0].name;// 取签约状态中文名字
    const vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });
  // 是否发起撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  insThis.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.onlineSigning === 'Y' ? (record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否') : null;
  });
  // 签署进度
  insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {
    const progress = record.totalSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
    const vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });
  // 签署方概览
  insThis.voList.setColumnTemplate("signAs", (text, record, i) => {
    const vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 签约人
  insThis.voList.setColumnTemplate("signerName", (text, record, i) => {
    const vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 签约人手机号
  insThis.voList.setColumnTemplate("signerPhone", (text, record, i) => {
    const vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); // Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 创建时间 
  insThis.voList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );
  // signOrder 签约顺序 在E签宝是可以编辑的
  insThis.voList.setColumnTemplate("signOrder", (text, record, i) => {
    // 历史页面都只读 撤销中、签约中、已签约 不可编辑
    const isReadOnly = props.isHistTaskPage || record.signStatus === 'RECALLING' || record.signStatus === 'SIGNING' || record.signStatus === 'SIGN_COMPLETE' || (props.readOnly && taskDefKey !== 'ContractAssetChange15')
    return record.onlineSigning === 'Y' && !isReadOnly ? (
      <InputNumber value={text} min="0" max="99" onChange={(v)=> inputNumberChange(v, record)}></InputNumber>
    ) : text;
  });
  }

const inputNumberChange = (v, record) => {
  record.signOrder = v;
  // 签约顺序
  _this.$rest.post(`/esign/updateSignOrder/${record.contractDocumentId}/${record.signOrder}`, {},undefined,"Mid").then(res => {
    if (res.code === '00000000') {
      tableRefresh();
    } else {
      Message.error(e.msg);
    }
  }).catch(e=>{
    Message.error(e.msg);
  });
}

// 下载已签约文件
const handleDownloadSignedFile = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  const fileIdList = [];
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const custNameBeforeV = baseInfoVoInfo && baseInfoVoInfo.getValue('custNameBefore'); // // 承租人【原】
  const custNameV = baseInfoVoInfo && baseInfoVoInfo.getValue('custName'); // 承租人【现】
  const custName = custNameV || custNameBeforeV;
  selectedRows.forEach((item, index) => {
    fileIdList.push(item.signedFileId ? item.signedFileId : item.lastFileId);
  });
  if (fileIdList.length === 0) {
    _this.$Message.error('当前没有可下载的已签约文件!');
    return;
  }
  const fileName = selectedRows[0].signedFileId ? selectedRows[0].signedFileName : selectedRows[0].lastFileName
  download(_this, fileIdList, '资产变更' +'-'+custName+_this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'.zip', fileName);
}

const importCallback = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success('上传成功')
    insThis.voList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error('上传失败')
    insThis.voList.refresh()
  }
}

const importCallbackSignFile = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success('上传成功，请检查签约方配置、签章配置是否正确！')
    insThis.voList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error('上传失败')
    insThis.voList.refresh()
  }
}

// 新增签约文件
const handleUpload = () => {
  _this.$rest.get(`/esign/getSignOrder/${props.param.procId}/CONTRACT/ASSET_CHANGE`, {}, null, 'mid')
    .then(res => {
      if (res.code === '00000000') {
        signOrder = res.data || 1;
        modalEntity = _this.$openModal(
          <EsignUpload disableSortOrder={false} param={{contractKey:props.contractId, requestNo: props.flowId, objectId: props.flowId, onlineSigning: 'signChannel' }} 
            actionUrl={'/assetchange/uploadContractFile'} context={'after'} disableOnlineSigning={false} onlineSigningWithLock={true}
            ref={esignUploadRef} saveCallBack={saveData} accept={['.docx', '.doc', '.pdf']} signOrder={signOrder} showBeforeRent={false}></EsignUpload>, {
          title: '新增合同文件',
          width: '480px',
          defaultButton: true,
          onOk(modal, component, button) {
            esignUploadRef.value.uploadFile(false); // 参数：false,不提示 "上传成功"
          }
        });
      } else {
        _this.$Message.error(langData.base.appframe.common.saveFailed);
      }
    })
    .catch(error => {
      // 处理异常
      console.log('getDiySignOrder error:', error);
    })
}

// 上传文件回调
const saveData = (fileStatus) => {
  if (fileStatus === true) {
    tableRefresh();
    if (modalEntity) modalEntity.close();    
  }
}

// 删除
const handleDelete = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let checkStatus = true;
  selectedRows.forEach((item, index) => {
    // INIT：待推送  CANCELED：已撤销  FAILED：推送失败
    if (!['INIT', 'CANCELED', 'FAILED'].includes(item.signStatus)) checkStatus = false;
  })
  if (!checkStatus) {
    _this.$Message.error('仅可对签约状态为“待推送”的记录进行删除');
    return;
  }
  // e签宝且已签约 或者 非e签宝且上传了签约文件的
  const len2 = selectedRows.filter(record=>(record.onlineSigning === 'Y' && record.signStatus === 'SIGN_COMPLETE') || (record.onlineSigning !== 'Y' && record.signedFileId));
  if(len2.length>0){
    _this.$Message.error('已上传“已签约文件”，不可删除！');
    return;
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      const list = [];
      selectedRows.forEach(item => list.push(item.contractDocumentId));
      insThis.voList.deleteRows(selectedRows).then(res => {
        if (res) {
          insThis.voList.refresh();
        }
      });
    }
  });
}

// 推送签约
const handlePushEsign = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let contractDocumentIdList = [];
  if (selectedRows.length > 0) {
    // 判断选择的数据都是签上E签宝
    const hasERows = selectedRows.filter(item => item.onlineSigning !== 'Y');
    if (hasERows.length > 0) {
      const errorFileName = hasERows.map((row) => row.fileName);
      Message.error('['+errorFileName.join(',')+']非线上E签宝的签约方式，不支持推送签约！');
      return;
    }
    // INIT：待推送  CANCELED：已撤销  FAILED：推送失败 且是e签宝的状态 线下签约是没有签约状态的
    const signedStatusErrorRows = selectedRows.filter(item => item.signStatus !== 'CANCELED' && item.signStatus !== 'INIT' && item.signStatus !== 'FAILED');
    if (signedStatusErrorRows.length > 0) {
      const errorFileName = signedStatusErrorRows.map((row) => row.fileName);
      Message.error('['+errorFileName.join(',')+']只能推送签约状态为待推送/已撤销/推送失败的记录！');
      return;
    }
    contractDocumentIdList = selectedRows.map((row) => row.contractDocumentId);
  } else {
    Message.error('请勾选一个或多个合同文本进行推送！');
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
      Message.error(res.msg)
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    Message.error(error.message)
  })
}

// 推送签约
const pushSign = (rows) => {
  const signOrderList = rows.map((row) => row.signOrder);
  // 去重
  const uniqueSignOrderList = [...new Set(signOrderList)].sort((a, b) => a - b);
  _this.$openLoading('签约推送中...');
  _this.$rest.post('/esign/pushSignExtra', {
    objectId: rows[0].objectId,
    objectType: rows[0].objectType,
    documentType: rows[0].documentType,
    signOrderList: uniqueSignOrderList
  }, undefined, "mid").then(res => {
    if (res.code === '00000000') {
      if (res.data) {
        if (res.data.result) {
          Message.info('电签推送成功！');
        } else {
          _this.$Notify.error('电签推送失败: ' + res.data.msg);
        }
      } else {
        _this.$Notify.error('电签推送失败: ' + res.msg);
      }
      props.refresh && props.refresh();
    } else {
      _this.$Notify.error('电签推送失败: ' + res.msg);
    }
    _this.$closeLoading();
  }).catch(error => {
    // 处理异常
    Message.error(error.message)
    _this.$closeLoading()
  });
}

// 签约撤销
const handleRevockEsign = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  if (selectedRows.length > 0) {
    // 仅e签宝签约文件支持撤销签约
    const hasSignItem = selectedRows.filter(item => item.onlineSigning !== 'Y');
    if (hasSignItem.length > 0) {
      const errorFileName = hasSignItem.map((row) => row.fileName);
      _this.$Message.error('['+errorFileName.join(',')+']非线上E签宝，不支持撤销签约！');
      return;
    }
    // 已撤销 CANCELED 推送失败 FAILED 待推送 INIT 撤销中 RECALLING 且是e签宝的状态 下线签约是没有签约状态的
    const hasStateItem = selectedRows.filter(item => item.signStatus === 'CANCELED' || item.signStatus === 'FAILED' || item.signStatus === 'INIT' || item.signStatus === 'RECALLING');
    if (hasStateItem.length > 0) {
      _this.$Message.error('文件尚未推送签约或在撤销中，不支持撤销！');
      return;
    }
  } else {
    _this.$Message.error('请勾选一个或多个合同文本进行撤销！');
    return;
  }
  const signOrderList = []; // signOrder 签约顺序 集合
  const contractDocumentIdList = []; // 不同签约顺序中的id 集合
  selectedRows.forEach((row, index) => {
    if(!signOrderList.contains(row.signOrder)){
      contractDocumentIdList.push(row.contractDocumentId);
      signOrderList.push(row.signOrder); // signOrder 签约顺序
    }
  });
  revockEsignExtra(_this, contractDocumentIdList, ()=>{
    Message.success('签约撤销成功！');
    props.refresh && props.refresh();
  });
}

// 签约撤销
const revockEsignExtra = (_this, contractDocumentIdList, callback) => {
  _this.$Modal.confirm({
    title: '撤销签约确认',
    content: '确定撤销合同文件吗？',
    onOk: () => {
      _this.$rest.post('/esign/getSignBatchCountExtra', contractDocumentIdList,{}, 'mid').then(res => {
        if (res) {
            _this.$Modal.confirm({
              title: '提示',
              content: '将文件所属批次内[' + res.data + ']个文件全部撤销，是否确认？',
              onOk: () => {
                _this.$openLoading('签约撤销中...')
                _this.$rest.post('/esign/cancelSignFlowExtra', {
                  contractDocumentIdList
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

// 修改签约人信息
const handleSignerInfo = (row) => {
  if (row.signStatus === 'SIGN_COMPLETE') {
    Message.error('已签约的文件不允许修改签约人');
    return;
  }
  if (row.signStatus === 'CANCELED' && row?.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约人');
    return;
  }

  _this.$openModal(<ContractConfigList contractDocumentId={row.contractDocumentId} type={'edit'} context={'mid'} dataType={'DIY'} flushSameSignerInfo={true}></ContractConfigList>, {
    title: '修改签约人',
    width: '66.4%',
    defaultButton: true,
    onOk(modal, component, button) {
      modal.close();
      insThis.voList.refresh();
    }
  });
}

// 签约方配置
const contractConfig = (record) => {
  if (record.remark && record.remark === '系统') {
    Message.error('系统生成的合同不允许修改签约方配置');
    return;
  }
  if (record.signStatus === 'CANCELED' && record?.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约方配置');
    return;
  }
  // 调用了签约方配置方法
  openContractConfigModal('签约方配置', 'edit', record)
}

const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}

const openContractConfigModal = (title, operation, record, type = 'normal') => {
  let baseFileId = record.baseFileId;
  const selectedRows = insThis.voList.getSelectedRows()
  const contractDocumentId = record?.contractDocumentId || selectedRows[0]?.contractDocumentId;
  let hasCanceled = false;
  const dataFormId = "esign-ESignSignatoryConfigList";
  partyListModal = _this.$openModal(
    <ContractPartyList
      contractDocumentId={contractDocumentId}
      baseFileId={baseFileId}
      dataFormId={dataFormId}
      changeContent = {props.changeContent}
      objectId = {record.objectId}
      documentType={record.documentType}
      contractId={props.contractId}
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
            insThis.voList.refresh();
          });
        }}
      >确&nbsp;认</Button>
    ],
  });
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

// 预览签章
const previewSignature = (record) => {
  let extParam = {}
  if (record.tplNo) {
    const fileNameSplit = record.fileName?.split('.') || []
    const fileType = fileNameSplit.length > 0 ? fileNameSplit[fileNameSplit.length-1]:null
    const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
    extParam = { pdfUrl }
  }
  extParam.baseFileId = record.baseFileId;
  const info= {
    ...extParam,
    contractDocumentId: record.contractDocumentId,// 合同ID
    context: 'mid',
    isView: true,// 预览
    custUpload: record.tplNo ? 'N' : 'Y',// 自定义上传文件
    noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

// 下载
const downloadFiles = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const custNameBeforeV = baseInfoVoInfo && baseInfoVoInfo.getValue('custNameBefore'); // // 承租人【原】
  const custNameV = baseInfoVoInfo && baseInfoVoInfo.getValue('custName'); // 承租人【现】
  const lesseeName = custNameV || custNameBeforeV; // 承租人
  if (selectedRows.length > 1) {
    let fileIds = selectedRows.map((row) => row.lastFileId);
    if(!viewPdfFlag && props.param.workflowTask.taskDefKey != null){
      fileIds = selectedRows.map((row) => row.oldFileId);
    }
    const params = {
      fileIds,
      'downloadName':lesseeName+'.zip'
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    return;
  }
  if(viewPdfFlag || props.param.workflowTask.taskDefKey == null){
    _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].lastFileId}`, 'get' ,{},{},{},'config');
  }else{
    _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].oldFileId}`, 'get' ,{},{},{},'config');
  }
  
}

const previewPDF = (fileName, fileId) => {
  _this.$previewDocument({fileId,fileName});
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

const handleChangeOnlineSign=(e,value,i, record)=>{
  const onlineSigning = e.target.value;
  const contractDocumentId = e.currentTarget.id;
  if (props.param.workflowTask.taskDefKey == 'ContractAssetChange15' && e.target.value !== 'Y' && record.onlineSigning === 'Y') {
    _this.$Modal.confirm({
      title: '提示',
      content: '当前节点不支持反向从“线下或契约锁”修改为“E 签宝”，确认修改?',
      onOk: () => {
        updateOnlineSigning(onlineSigning, contractDocumentId, i)
      },
      onCancel: () => {
        let eId = document.getElementById(contractDocumentId);
        eId.children[0].options[0].selected = true;
      }
    });
  } else {
    updateOnlineSigning(onlineSigning, contractDocumentId, i)
  }
}

const updateOnlineSigning = (onlineSigning, contractDocumentId, i) => {
  const dataN = insThis.voList.getData();
  dataN[i].onlineSigning = onlineSigning;
  const list = [];
  list.push({
    onlineSigning: onlineSigning,
    contractDocumentId: contractDocumentId
  });
  _this.$rest.post('/esign/updateOnlineSigning', list,undefined,"mid").then(ret => {
    if (ret.data) {
      Message.success('操作成功');
      tableRefresh();
    }
  }).catch(e=>{
    Message.error(e.message);
  })
}

const tableRefresh = () => {
  insThis.voList.refresh();
}

const render = () => {
  return props.contractId && (
    <div class={`${_prefix}-custTable`}>
      <DataTable
        dataFormId={"contractdocument-DocumentSignList"}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="mid"
        selectionType='multiple'
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractId: props.contractId,
          docuemntType: 'ASSET_CHANGE',
          objectType: 'CONTRACT',
          objectId: props.flowId
        }}
      />
    </div>
  )
}

defineExpose({
  tableRefresh,
  insThis
})

</script>

<style lang="less">
@import url(../../../../../src/style/esign.less);

.ant-upload{
  span{
    font-size: 14px !important;
  }
}

.contract-operation {
  a {
    display: block;
  }
  .contract-upload{
    line-height: normal !important;
    button{
      padding:0;
      line-height: normal !important;
      height: auto !important;
    }
  }
}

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
