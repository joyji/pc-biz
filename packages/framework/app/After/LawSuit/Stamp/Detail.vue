<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {ContractPartyList, DetailInfo, Message,EsignUpload,ContractTemplateTable} from "@amix/components"

import SelectCase from "./SelectCase.vue";
import AddContract from "./AddContract.vue";
import AddUse from "./AddUse.vue";
import TemplateList from "./TemplateList.vue";
import SelectRelationContract from "./SelectRelationContract.vue"
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import ContractConfigList from '../../../Mid/Contract/Issue/ContractConfigList.vue'
import { openCustDetailPage } from "@/hooks/useAfterApiHook";
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import {useAppStore} from "@/stores/app";
import {download,refreshSignStatus} from'@/hooks/useEsignApiHook';
import EsignRecordList from "../../../../../components/src/esign/esignrecordlist";

const _this  = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly','isHistTaskPage']);
const esignUploadRef = ref(null);
const contractTemplateTableRef = ref();

const store = useAppStore();

const state = reactive({
  params: {
    taskDefKey:null,
    flowId:null,
    finishTime:null
  },
  getSelectCaseModel:null,
  dataList:[
  ]
});

state.params.taskDefKey = props.param.workflowTask.taskDefKey;
state.params.flowId = props.param.workflowTask.procId;
state.params.finishTime = props.param.workflowTask.finishTime;



onMounted(() => {
  // 获取模板信息
  refreshTemplate();
})

const refreshTemplate = ()=>{
  const url = `/lawsuitstamp/refreshTemplate`
  _this.$rest.post(url,{...props.param}).then((value) => {
    contractTemplateTableRef._value.refreshContract(value.data);
  })
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('needFinAudit', _this.voInfo.getValue('needFinAudit') + '')
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}
// 关联案件
const relationFormReady = (voRelationList) => {
  _this.voRelationList = voRelationList
  _this.voRelationList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewCaseDetail(record)}>{record.caseNo}</a>;
  });
  _this.voRelationList.setColumnTemplate('customerName', (text, record, i) => {
    return <a onClick={() => viewCustDetail(record)}>{record.customerName}</a>;
  });
  if (!props.readOnly){
    _this.voRelationList.addButton(
        [
          {
            name: "选择",
            type: "primary",
            onClick: selectRelation,
            disabled:props.readOnly
          },
          {
            name: "删除",
            type: "primary",
            onClick: delRelationCase,
            disabled:props.readOnly
          }
        ]
    )
  }

  _this.voRelationList.setColumnTemplate("object", (text, record, i) => {
    if(record.object != null && typeof record.object==="string"){
      const temp=record.object.replaceAll("\\", "")
      record.object=temp
      record.object=JSON.parse(record.object)
    }
    return (
        <div>
          {
            record.object.map((item,index)=>{
              return <div>
                {item.custName}
              </div>
            })
          }
        </div>
    )
  })
  _this.voRelationList.setColumnTemplate('contractNo',(text)=>{
    if(!text){
      return '--'
    }
    if(text.split(',').length>1){
      return <Tooltip title={text}>{text.split(',').splice(0,1).join(',')+'...'}</Tooltip>
    }
    return text
  })
}

const delRelationCase = () => {
  const selectedRows = _this.voRelationList.getSelectedRows();
  if (selectedRows.length !== 0) {
    _this.voRelationList.invoke('validate',{...props.param,dataList:selectedRows}).then(()=>{
      _this.$Modal.confirm({
        title: "删除提示",
        content: "请确认是否删除记录？",
        onOk: () => {
          _this.$rest.post('/lawsuitstamp/delStampCaseRelation',
              selectedRows
              , null, 'after').then(() => {
            _this.voRelationList.refresh();
          }).catch(e => {
            _this.$Message.error(e.message);
          });
        },
        onCancel() {
        }
      })
    }).catch(e => {
      _this.$Message.error(e.message);
    })
  } else {
    _this.$Message.error("请选中一条记录");
  }

}


const viewCustDetail = (record) => {
  openCustDetailPage(_this, record.customerId);
}

const viewCaseDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    // preId: props.param.__id,
    caseId: record.caseId,
    readOnly:true
  });
}
const selectRelation = () => {
  state.getSelectCaseModel = _this.$openModal(<SelectCase onCloseSelectCaseModel = {closeSelectCaseModel}     stampId={props.param.stampId}/>, {
    defaultButton: true,
    title: '选择案件',
    width: '50%',
    onOk: (modal, component, btn) => {
      const datas = component.getData();
      if (datas.length < 1) {
        _this.$Message.error('请选中一条记录');
        return;
      }

      _this.$rest.post('/lawsuitstamp/saveStampCaseRelation', {
        "data": {
          "lawsuitStamp": getBaseInfo(),
          "relations": datas
        }

      }, null, 'after').then(() => {
        _this.voRelationList.refresh();
      }).catch(e => {
        _this.$Message.error(e.message);
      });
      // _this.voRelationList.addRows(datas)
      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

const closeSelectCaseModel = () =>{
  state.getSelectCaseModel.close()
}

const relationDataReady = (voRelationList) => {
  // refreshTemplate();
};
// 合同模板
// const templateFormReady = (voList) => {
//   _this.voTemplateList = voList
//   _this.voTemplateList.setColumnsEditMode(['name'])
//   const dict = [
//     {
//       "code": "1",
//       "name": "测试啊"
//     }
//   ]
//   _this.voTemplateList.setColumnDict("name", [{ code: '1', name: "男" }, {
//     code: '2',
//     name: "女"
//   }])
//
// }
// const templateDataReady = (voList) => {
// };

// 生成合同
const contractFormReady = (voContractList) => {
  _this.voContractList = voContractList

  _this.voContractList.setColumnTemplate('op', (text, record, i) => {
    if (!props.readOnly) {
      if (record.onlineSigning === 'Y') {
        if (record.signStatus === 'RECALLING'  || record.signStatus === 'SIGNING') {
          return (
            <div>
              <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a><br/>
              <a onClick={() => previewSignature(record)}>预览签章</a><br/>
              <a onClick={() => handleShowRecord(record)}>操作记录</a><br/>
              <Upload action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
                onChange={onChangeUploadSignFile}
                classType={'link'} name={'上传'}
                customDocumentSuffix={['.pdf', '.doc', '.docx']} />
            </div>
          );
        } else if (record.signStatus === 'INIT' || record.signStatus === 'CANCELED' || record.signStatus === 'FAILED') {
          if (record.remark && record.remark === '系统') {
            return (
              <div>
                <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a><br/>
                <a onClick={() => previewSignature(record)}>预览签章</a><br/>
                <a onClick={() => handleShowRecord(record)}>操作记录</a><br/>
                <Upload action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
                  onChange={onChangeUploadSignFile}
                  classType={'link'} name={'上传'}
                  customDocumentSuffix={['.pdf', '.doc', '.docx']} />
              </div>
            );
          } else {
            return (
              <div>
                <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a><br/>
                <a onClick={() => contractConfig(record)}>签约方配置</a><br/>
                <a onClick={() => previewSignature(record)}>预览签章</a><br/>
                <a onClick={() => handleShowRecord(record)}>操作记录</a><br/>
                <Upload action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
                  onChange={onChangeUploadSignFile}
                  classType={'link'} name={'上传'}
                  customDocumentSuffix={['.pdf', '.doc', '.docx']} />
              </div>
            );
          }
        } else {
          return (
            <div>
              <a onClick={() => previewSignature(record)}>预览签章</a><br/>
              <a onClick={() => handleShowRecord(record)}>操作记录</a>
            </div>
          );
        }
      } else {
        if (record.onlineSigning !== 'Y' && record.contractDocumentId) {
          if (state.params.taskDefKey === 'task01' && !state.params.finishTime) {
            return (
              <div>
                <Upload 
                  classType={'link'} 
                  data={{stampId: record.stampId, fileType: 'Offline', contractDocumentId: record.contractDocumentId}} 
                  action={'/lawsuitstamp/uploadSignFile'} 
                  onChange={onChangeUploadFile} 
                  contextPath={'after'} 
                  customDocumentSuffix={['.pdf', '.doc', '.docx']}
                  name="上传">
                </Upload><br/>
              </div>
            );
          }
          if (state.params.taskDefKey === 'task04' && !state.params.finishTime && record.contractDocumentId) {
            return (
              <div>
                <Upload 
                  classType={'link'} 
                  data={{stampId: record.stampId, fileType: 'Signed', contractDocumentId: record.contractDocumentId}} 
                  contextPath={'after'} 
                  action={'/lawsuitstamp/uploadSignFile'} 
                  onChange={onChangeUploadFile} 
                  customDocumentSuffix={['.pdf', '.doc', '.docx', '.zip']}
                  name="上传已签约文件">
                </Upload><br/>
              </div>
            );
          }
        }
      }
    } else {
      if (record.onlineSigning === 'Y') {
        if (state.params.taskDefKey === 'task04' && record.signStatus !== 'SIGN_COMPLETE' ) {
          return (
            <div>
              <a onClick={() => handleModifyContractor(record)}>修改签约人信息</a><br/>
              <a onClick={() => previewSignature(record)}>预览签章</a><br/>
              <a onClick={() => handleShowRecord(record)}>操作记录</a><br/>
            </div>
          );
        } else {
          return (
            <div>
              <a onClick={() => previewSignature(record)}>预览签章</a><br/>
              <a onClick={() => handleShowRecord(record)}>操作记录</a><br/>
            </div>
          );
        }
      } else {
        if (state.params.taskDefKey === 'task04' && !state.params.finishTime && record.contractDocumentId) {
            return (
              <div>
                <Upload
                  classType={'link'}
                  data={{stampId: record.stampId, fileType: 'Signed', contractDocumentId: record.contractDocumentId}}
                  contextPath={'after'}
                  action={'/lawsuitstamp/uploadSignFile'}
                  onChange={onChangeUploadFile}
                  customDocumentSuffix={['.pdf', '.doc', '.docx', '.zip']}
                  name="上传已签约文件">
                </Upload><br/>
              </div>
            );
          }
      }
    }
  });

  _this.voContractList.setColumnTemplate('docList', (text, record, i) => {
    return (
      <div>
        <a onClick={() => look(text, record, i)}>{record.docList}</a>
      </div>
    )
  })

  initGenContractButton();
  _this.voContractList.setColFixed('op','right');
  _this.voContractList.setColFixed(['tplSubclass', 'tplName', 'fileName'], 'left');
}

const initGenContractButton = () => {
  if (!props.readOnly && state.params.taskDefKey === 'task01' && !state.params.finishTime && !props.isHistTaskPage){
    _this.voContractList.addButton(
        [
          {
            name: "新增",
            type: "primary",
            onClick: generateContractAdd,
            disabled:props.readOnly
          },
          {
            name: "删除",
            type: "primary",
            onClick: generateContractDelete,
            disabled:props.readOnly
          },
          {
            name: "下载",
            selectBind: true,
            onClick: generateContractDownload
          },{
            name: "下载已签约文件",
            selectBind: true,
            onClick: handleDownloadSignedFile
          }
        ]
    )
  } else if (state.params.taskDefKey === 'task04' && !state.params.finishTime && !props.isHistTaskPage){
    _this.voContractList.addButton(
        [
          {
            name: "推送签约",
            type: "primary",
            onClick: handlerPushSign,
          },
          {
            name: "撤销签约",
            type: "primary",
            onClick: handleRevockEsign,
          },{
            name: '刷新签约状态',
            selectBind: true,
            type: "primary",
            onClick: handlerRefresh
          },
          {
            name: "下载",
            selectBind: true,
            onClick: generateContractDownload
          },{
            name: "下载已签约文件",
            selectBind: true,
            onClick: handleDownloadSignedFile
          }
        ]
      )
  } else {
    _this.voContractList.addButton(
        [
          {
            name: "下载",
            selectBind: true,
            onClick: generateContractDownload
          },{
            name: "下载已签约文件",
            selectBind: true,
            onClick: handleDownloadSignedFile
          }
        ]
    )
  }
}

const look = (text, record, i) => {
  const signPass = record.signPass;
  if (signPass && signPass === 'Esign') {
    _this.$previewDocument({ fileId: record.lastBaseFileId, fileName: record.docList })
  } else {
    _this.$previewDocument({ fileId: record.fileId, fileName: record.docList })
  }
}

const generateContractAdd = () => {
  addContract("add");
}

// 新增签约文件，获取合同列表
const getEsignContract = (callback) => {
  _this.$rest.post('/lawsuitstamp/getStampContract', {
    "stampId": props.param.stampId
  }, null, 'after').then((res) => {
    const contractList = [];
    if (res.data !== null && res.data !== undefined) {
      res.data.map(item => {
        const newObject = {
          label: item.contractNo,
          value: item.contractId
        }
        contractList.push(newObject)
      });
    }
    // 获取签约批次
    getSignOrder(props.param.stampId, [...new Set(contractList.map(JSON.stringify))].map(JSON.parse), callback);
  }).catch(error => {
    // 处理异常
    console.log('getEsignContract error:', error);
  });
}

// 删除签约文件
const deleteSignFile = (record, fileType) =>{
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.$rest.post(`/lawsuitstamp/deleteSignFile/${record.contractDocumentId}/${fileType}`, {}).then(res => {
        if(res.code === '00000000'){
          _this.voContractList.refresh();
          _this.$Message.success('删除签约文件成功')
        }else{
          _this.voContractList.refresh();
          _this.$Message.error('删除签约文件失败')
        }
      }).catch(error => {
        _this.$Message.error(error.message)
      })
    }
  })
}

// 刷新签约状态
const handlerRefresh = () => {
    const selectedRows = _this.voContractList.getSelectedRows();
    refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

// 获取签约的批次号
const getSignOrder = (objectId, contractList, callback) =>  {
  // 获取签约的批次号
  _this.$rest.get(`/esign/getSignOrder/${objectId}/LAWSUIT_STAMP/LAWSUIT_STAMP`,{},undefined,"mid").then(res => {
    if (res) {
      callback && callback(objectId, contractList, res.data || 1);
    } else {
      _this.$Message.error(langData.base.appframe.common.saveFailed)
    }
  }).catch(error => {
    // 处理异常
    console.log('getSignOrder error:', error);
  })
}

// 新增签约文件
const addContract = (operation) => {
  getEsignContract((objectId, contractList, signOrder) => {
    _this.modalRef = _this.$openModal(<EsignUpload param={{ objectId: objectId }}
      actionUrl={`/lawsuitstamp/upload`}
      context={'after'}
      signOrder={signOrder}
      disableOnlineSigning={false}
      showBeforeRent={false}
      ref={esignUploadRef}
      saveCallBack={saveCallBack}
      onlineSigningWithLock={true}
      disableSortOrder={true}
      accept={['.pdf', '.doc', '.docx']}
      showChooseContract={true}
      contractNumberList={contractList}
    />, {
      title: '新增合同文件',
      defaultButton: true,
      width: '480px',
      operation,
      userId: operation === "edit" ? userId : null,
      refresh: tableRefresh,
      onOk: (modal, component, but) => {
        nextTick(() => {
          esignUploadRef.value.uploadFile(false).then(res => {
            const data = esignUploadRef.value.getData()
            state.signOrder = data.signOrder;
            state.onlineSigning = data.onlineSigning;
            state.chooseContract = data.contractId;
            if (data.contractId) {
              state.contractNo = contractList.filter(item => item.value === data.contractId)[0].label;
            }
          });
        })

      },
      onCancel: (modal, component) => { },
    });
  });
}

// 上传后执行的操作，在此处新开一个接口，增加一条合同记录等操作
const saveCallBack = (isSuccess, result, data) => {
  if (isSuccess) {
      if ( _this.modalRef)  _this.modalRef.close(); 
      _this.$closeLoading()
      _this.voContractList.refresh();
  }
}

const tableRefresh = () =>{
  _this.voContractList.refresh();
}

const previewSignature = (record) => {
  let extParam = {}
  let baseFileId = record.lastBaseFileId;
  if (record.tplNo) {
      const fileNameSplit = record.fileName?.split('.') || []
      const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
      const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${record.fileId}/${fileType}`, false, 'mid');
      extParam = { pdfUrl }
  } else {
      extParam = { baseFileId: record.lastBaseFileId }
  }
  baseFileId = record.lastBaseFileId;
  const info={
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

// 操作记录
const handleShowRecord = (record) => {
  const dataFormId = "esign-ESignRecordList";
  _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId} />, {
    contractDocumentId: record.contractDocumentId,
    title: '操作记录',
    width: '88%',
    defaultButton: false
  })
}

// 推送签约
const handlerPushSign = () =>{
  const selectedRows = _this.voContractList.getSelectedRows();
  let contractDocumentIdList = [];
  if (selectedRows.length > 0) {
    // 判断选择的数据都是签上E签宝
    let errorRows = selectedRows.filter(item => item.onlineSigning !== 'Y');
    if (errorRows.length > 0) {
      let errorFileName = errorRows.map((row) => row.fileName);
      _this.$Message.error('['+errorFileName.join(',')+']非线上E签宝的签约方式，不支持推送签约！');
      return;
    }
    let signedStatusErrorRows = selectedRows.filter(item => item.signStatus != 'CANCELED' && item.signStatus != 'INIT' && item.signStatus != 'FAILED');
    if (signedStatusErrorRows.length > 0) {
      let errorFileName = signedStatusErrorRows.map((row) => row.fileName);
      _this.$Message.error('['+errorFileName.join(',')+']只能推送签约状态为待推送/已撤销/推送失败的记录。');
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
  // 排序
  _this.$openLoading('签约推送中...')
  _this.$rest.post('/esign/pushSignExtra', {
    objectId: rows[0].objectId,
    objectType: rows[0].objectType,
    documentType: rows[0].documentType,
    signOrderList: uniqueSignOrderList
  }, undefined, "mid").then(res => {
    if (res.data) {
      if (res.data.result) {
        _this.$Message.success('电签推送成功')
      } else {
        _this.$Notify.error('电签推送失败: ' + res.data.msg)
      }
    } else {
      _this.$Notify.error('电签推送失败: ' + res.msg)
    }
    _this.$closeLoading()
    _this.voContractList.refresh();
  }).catch(error => {
    // 处理异常
    _this.$Message.error(error.message);
    _this.$closeLoading()
  })
}

//签约撤销
const handleRevockEsign = () => {
  const rows = _this.voContractList.getSelectedRows();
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
    _this.voContractList.refresh();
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

// 删除签约文件
const generateContractDelete = () => {
  let rows = _this.voContractList.getSelectedRows();
  if (rows.size()===0){
    _this.$Message.error('请选中一条记录');
    return;
  }
  let contractDocumentIdList = [];
  let scontractIdList = [];
  let size = 0;
  rows.forEach((item, index) => {
    if (item.contractDocumentId) {
      if (item.onlineSigning === 'Y' && !(item.signStatus == 'INIT' || item.signStatus == 'FAILED' || item.signStatus == 'CANCELED')) {
        size++;
      }
    }
    if (item.contractDocumentId) {
      contractDocumentIdList.push(item.contractDocumentId);
    }
    scontractIdList.push(item.scontractId);
  });
  if (size > 0) {
    _this.$Message.error('仅允许删除：待推送、推送失败、已撤销的数据!');
    return;
  }
  
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.voContractList.invoke('deleteDocument', {
        scontractIdList: scontractIdList,
        contractDocumentIdList: contractDocumentIdList
      }).then((res) => {
        if (res.code === '00000000') {
          _this.$Message.success('删除成功');
        } else {
          _this.$Message.error('删除失败');
        }
        _this.voContractList.refresh();
      }).catch((err) => {
        _this.$Message.error(err.message);
      })
    }
  })
}


// 检查当前节点是否显示原始文件
const checkTaskShowOldFile = () => {
  if (state.params.taskDefKey === 'task01' 
      || state.params.taskDefKey === 'task02' 
      || state.params.taskDefKey === 'task03') {
    return true;
  } else {
    return false;
  }
}

// 签约合同下载
const generateContractDownload = () => {
  const selectedRows = _this.voContractList.getSelectedRows();
  if (selectedRows.size()===0){
    _this.$Message.error('请选中一条记录');
    return;
  }
  const fileInfoList = [];
  selectedRows.forEach((item, index) => {
    if (item.templateName !== '应收债权明细表' && item.lastFileId) {
      if (checkTaskShowOldFile()) {
        fileInfoList.push({
          fileId: item.oldFileId, 
          fileName: item.oldFileName
        });
      } else {
        fileInfoList.push({
          fileId: item.lastFileId, 
          fileName: item.fileName
        });
      }
    } else {
      fileInfoList.push({
        fileId: item.fileId, 
        fileName: item.fileName
      });
    }
  });
  _this.$rest.download('/letters/download', 'post', JSON.stringify({ fileList: fileInfoList, zipFileName: '诉讼材料用印'+ _this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'.zip' }), null, 'postJson', 'after');
}



// 下载已签约文件
const handleDownloadSignedFile = () => {
  let selectedRows = _this.voContractList.getSelectedRows();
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
  download(_this, fileIdList, '诉讼材料用印.zip', selectedRows[0].signedFileName);
}

const handleFileName = (fileName) => {

  const dotIndex = fileName.lastIndexOf('.');
  const nameWithoutExtension = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  return nameWithoutExtension;
}

// 签约文件数据初始化
const contractDataReady = (voContractList) => {
  _this.voContractList = voContractList
  const signStatusDic = _this.voContractList.getColumnDict("signStatus");
  // 签约状态
  _this.voContractList.setColumnTemplate('signStatus', (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const signStatusDicList = signStatusDic.filter(it => it.code === record.signStatus);// 取签约状态中文名字
    if (signStatusDicList.length > 0) {
      const signStatusName = signStatusDicList[0].name;
      const vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
      return h("div", { class: "signStatus", innerHTML: vhtml });
    }
  });

  
  const onlineSigningDic = _this.voContractList.getColumnDict('signPass');
  // 签约方式
  _this.voContractList.setColumnTemplate('signPass', (text, record, i) => {
    if (!record.contractDocumentId) {
      return '--';
    }
    if(!onlineSigningDic || onlineSigningDic.length===0) {
      return '--';
    }
    let dict = onlineSigningDic;
    let suffix = record.lastFileName.substr(record.lastFileName.lastIndexOf('.'));
    if (record.onlineSigning !== 'Y' && suffix.toUpperCase() !== '.PDF') {
      dict = onlineSigningDic.filter(item => item.code !== 'Esign');
    }
    let readOnlyFlag = 'Y';
    if (props.readOnly || record.signStatus === 'SIGN_COMPLETE' || record.signStatus === 'SIGNING') {
      readOnlyFlag = 'N';
    }
    const vhtml = useFmtOnlineSigning(record.signPass, dict, readOnlyFlag);
    return h("div", { 
      class: "onlineSigning", 
      id: record.contractDocumentId, 
      innerHTML: vhtml ,
      onChange: (e, value)=>handleChangeOnlineSign(e, value, i)
    });
  });


  // 文件名称列样式
  const styleObj = {display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};

  _this.voContractList.setColumnWidth(['fileName','lastFileName','signedFileName'], '200px');

  // 原始文件
  _this.voContractList.setColumnTemplate('fileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (record.contractDocumentId) {
      // 法务task03节点显示带批注的文件
      if (checkTaskShowOldFile() && record.commentBaseFileId) {
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: record.commentFileId, fileName: text })} title={record.oldFileName}>{record.oldFileName}</a>
          </div>
        )
      } else {
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: record.fileId, fileName: text })} title={text}>{text}</a>
          </div>
        )
      }
    } else {
      return <div style={style} title={text}>{text}</div>
    }
  });

  // 最新文件
  _this.voContractList.setColumnTemplate('lastFileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if (record.contractDocumentId) {
      if (checkTaskShowOldFile() && record.commentBaseFileId) {
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: record.commentFileId, fileName: text })} title={record.oldFileName}>{record.oldFileName}</a>
          </div>
        )
      } else {
        return (
          <div style={style} >
            <a onClick={() => _this.$previewDocument({ fileId: record.lastFileId, fileName: text })} title={text}>{text}</a>
          </div>
        )
      }
    } else {
      return <div style={style} title={record.fileName}>{record.fileName}</div>
    }
  });

  //已签约文件
  _this.voContractList.setColumnTemplate('signedFileName', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if(!text){
      return '--'
    }
    if (record.contractDocumentId && text) {
      let suffix = text.substr(text.lastIndexOf('.'), 4);
      if (suffix.toUpperCase() !== '.ZIP') {
        let fileId = record.signedFileId ? record.signedFileId : record.lastFileId;
        return (
          <div style={style} title={text}>
            <a onClick={() => {
              _this.$previewDocument({ fileId: fileId, fileName: text })
            }}>{text}</a>
          </div>
        );
      }
    } else {
      return <div style={style} title={text}>{text}</div>
    }
  });

  // 签署方概览
  _this.voContractList.setColumnTemplate("signAs", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
    // 签约顺序
    _this.voContractList.setColumnTemplate("signOrder", (text, record, i) => {
    if (!record.onlineSigning || record.onlineSigning !== 'Y') {
      return '--';
    }
    return text;
  });
  // 签约人
  _this.voContractList.setColumnTemplate("signerName", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y'||!text) {
      return '--';
    }
    const vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 签约人手机号
  _this.voContractList.setColumnTemplate("signerPhone", (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y'||!text) {
      return '--';
    }
    const vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); // Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  // 创建时间
  _this.voContractList.setColumnTemplate("createdTime", (text, record, i) => {
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  });


  // 是否发起撤销
  _this.voContractList.setColumnTemplate('isCancel', (text, record, i) => {
    if (!record.contractDocumentId) {
      return '--';
    }
    return text === 'Y' ? '是' : '否';
  });

  // 客商是否签毕
  _this.voContractList.setColumnTemplate('signComplete', (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    return record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });

  // 签署进度
  _this.voContractList.setColumnTemplate('signProgress', (text, record, i) => {
    if (!record.contractDocumentId || record.onlineSigning !== 'Y') {
      return '--';
    }
    const progress = record.totalSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
    const vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", { class: "signProgress", innerHTML: vhtml });
  });
};

// 用印申请
const useFormReady = (voUseList) => {
  _this.voUseList = voUseList
  if (state.params.taskDefKey === 'task04' && !state.params.finishTime && !props.isHistTaskPage) {
    _this.voUseList.addButton(
      [
        {
          name: "生成用印秘钥",
          type: "primary",
          onClick: genUse,
        }
      ]
    )
  } else if(state.params.taskDefKey === 'task01' && !state.params.finishTime){
    if (!props.readOnly){
      _this.voUseList.addButton(
          [
            {
              name: "新增",
              type: "primary",
              onClick: addUse,
              disabled:props.readOnly
            },
            {
              name: "修改",
              type: "primary",
              onClick: updateUse,
              disabled:props.readOnly
            },
            {
              name: "删除",
              type: "primary",
              onClick: delUse,
              disabled:props.readOnly
            }
          ]
      )
    }
  }

}
const addUse = () => {
  _this.$openModal(<AddUse param={{ ...props.param, useId: 'x' }} />, {
    defaultButton: true,
    title: '新增用印',
    width: '50%',
    onOk: (modal, component, btn) => {
      component.save((err, values) => {
        console.log(err, values)
        if (!err) {
          _this.$Message.success('保存成功');
          modal.close();
          _this.voUseList.refresh();
        } else {
          _this.$Message.error(err.message)
          btn.setLoading(false);
        }
      })



    },
    onCancel: (a, b) => {
    }
  });
}
const updateUse = () => {
  const selectedRows = _this.voUseList.getSelectedRows();
  if (selectedRows.length === 1) {
    _this.$openModal(<AddUse param={{ ...props.param, useId: selectedRows[0].useId }} />, {
      defaultButton: true,
      title: '修改用印',
      width: '50%',
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          _this.voUseList.refresh();
          console.log(err, values)
        })
        modal.close()  // 请求成功处理"
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.error("请选中一条记录");
  }
}
const delUse = () => {
  const selectedRows = _this.voUseList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: "删除提示",
      content: "是否确认删除",
      onOk: () => {
        _this.voUseList.deleteRows(selectedRows)
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.error("请选中一条记录");
  }
}
const genUse = () => {
  let dataList = _this.voUseList.getData();
  if (dataList.length == 0) {
    _this.$Message.error("当前没有数据可生成");
    return;
  }
  if (dataList.some(item => item.code != null)) {
    _this.$Message.error("存在已生成的用印码");
    return;
  }
  _this.$openLoading('正在生成用印码...');
  _this.$rest.post('/lawsuitstamp/genStamp/' + props.param.stampId, {}, null, 'after').then(() => {
    _this.$Message.success("操作成功");
    _this.voUseList.refresh();
    _this.$closeLoading();
  }).catch(e => {
    _this.$closeLoading();
    _this.$Message.error(e.message);
  });
}

const useDataReady = (voUseList) => {
};

const validateInfo = () => {
  _this.voInfo.validateItem('reason')
  _this.voInfo.validateItem('needFinAudit')
  return;
}

const getBaseInfo = () => {
  return _this.voInfo.getData();
}

const getVoUseListData = () => {
  return _this.voUseList.getData();
}

const getContractList = () => {
  return _this.voContractList.getData();
}

const getRelationData = () => {
  return _this.voRelationList.getData();
}
const genContract = () => {
  const tp = contractTemplateTableRef.value.getAllContractList();
  const selectedArra = []
  tp.forEach(item => {
    item.contractWordDetail.forEach(word => {
      word.selecteds.forEach(selected => {
        const detail = word.templateDetail.filter(i => i.templateId === selected)[0]
        detail.templateShowClassifyDetail = word.templateShowClassifyDetail
        detail.templateSubcategory = word.templateSubcategory
        selectedArra.push(detail)
      })
    })
  })
  console.log("-->", tp)
  console.log("合同模板id", selectedArra)
  let flag = false;
  for (let i = 0; i < selectedArra.length; i++) {
    if(selectedArra[i].templateId ==='T202412160001' || selectedArra[i].templateId ==='T202412160002'){
      flag = true;
      break
    }
  }
  if (selectedArra.length > 0) {
    _this.$openModal(<SelectRelationContract param={{ ...props.param,stampId:props.param.stampId,flag}} />, {
      defaultButton: true,
      title: '选择业务合同',
      width: '30%',
      onOk: (modal, component, btn) => {
        component.validate((res)=>{
          if(res){
            return;
          }
          const relationContractData = component.getRelationContractData()
          console.log(JSON.stringify(relationContractData))
          const allContract = _this.voContractList.getData();
          console.log(JSON.stringify(allContract))
          // 校验合同模板小类是否符合合同的业务类型
          const url = `/lawsuitstamp/validate`
          _this.$rest.post(url,{templates:selectedArra,contractNo:relationContractData.contractNo}).then((value) => {
            for (let i = 0; i < selectedArra.length; i++) {
              console.log(JSON.stringify(selectedArra[i]))
              const itemTemplate = selectedArra[i];
              const contract = allContract
                  .find(item => itemTemplate.templateName === item.tplName && item.contractNos.includes(relationContractData.contractNo));
              if (contract !== null && contract !== undefined && itemTemplate.templateName.indexOf("2份") < 0){
                _this.$Message.error("当前业务合同已生成"+itemTemplate.templateName+"合同模版，无需重复生成。");
                modal.close()
                return;
              }
            }

            _this.$openLoading('合同生成中...', 2000);
            _this.$rest.post('/lawsuitstamp/genContract', {
              "data": {
                "stampId": props.param.stampId,
                "templates": selectedArra,
                "contractNo":relationContractData.contractNo,
                "baseDate":relationContractData.baseDate,
                "flowId":state.params.flowId
              }
            }, null, 'after').then((data) => {
              if (data.code === '00000000'){
                _this.$closeLoading();
                _this.$Message.success("生成合同成功");
                _this.voContractList.refresh();
              }else {
                _this.$Message.error(data.msg);
                _this.$closeLoading();
                _this.voContractList.refresh();
              }
            }).catch(e => {
              _this.$closeLoading();
              _this.$Message.error(e.message);
            });
          }).catch(e => {
            _this.$Message.error(e.message);
          });
          modal.close()
        })
      },
      onCancel: (a, b) => {
      }
    });


  } else {
    _this.$Message.error("请选中一条需要生成的合同模版信息。");
  }
}

const templateList = [
  {
    "templateCategory": "100",
    "templateShowClassify": "诉讼合同",
    "contractWordDetail": [
      {
        "templateSubcategory": "10010",
        "templateShowClassifyDetail": "诉讼用印合同",
        "selecteds": [],
        "templateDetail": [
          {
            "templateId": "T202411280038",
            "templateName": "起诉状--直租",
            "templateNo": "T202411280038",
            "isEdit": "Y",
            "productType": "ProductType.1,ProductType.2,ProductType.3",
            "detailShowOrder": 2,
            "templateTip": null
          },
          {
            "templateId": "T202411280037",
            "templateName": "起诉状--回租",
            "templateNo": "T202411280037",
            "isEdit": "Y",
            "productType": "ProductType.1,ProductType.2,ProductType.3",
            "detailShowOrder": 2,
            "templateTip": null
          },
          {
            "templateId": "T202411280033",
            "templateName": "诉讼授权委托书",
            "templateNo": "T202411280033",
            "isEdit": "Y",
            "productType": "ProductType.1,ProductType.2,ProductType.3",
            "detailShowOrder": 2,
            "templateTip": null
          },
          {
            "templateId": "0",
            "templateName": "应收债权明细",
            "templateNo": "0",
            "isEdit": "Y",
            "productType": "",
            "detailShowOrder": 2,
            "templateTip": null
          }
        ]
      }
    ]
  }
]

// 签署方配置
const contractConfig = (record) => {
  if (record.remark && record.remark === '系统') {
    Message.error('系统生成的合同不允许修改签约方配置');
    return;
  }
  if (record.signStatus === 'CANCELED' && record.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约方配置');
    return;
  }
  // 调用了签约方配置方法
  openContractConfigModal('签约方配置', 'edit', record)
}

let partyListModal = null;// 签约方弹层对象
const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}

const activeTabId = store.activeTabId;

const openContractConfigModal = (title, operation, record, type = 'normal') => {
  const selectedRows = _this.voContractList.getSelectedRows()
  const contractDocumentId = record?.contractDocumentId || selectedRows[0]?.contractDocumentId;
  let hasCanceled = false;
  const dataFormId = "esign-ESignSignatoryConfigList";
  const contractId = record?.contractId || selectedRows[0]?.contractId;;
  let baseFileId = record.lastBaseFileId;

  partyListModal = _this.$openModal(
      <ContractPartyList
          contractDocumentId={contractDocumentId}
          baseFileId={baseFileId}
          dataFormId={dataFormId}
          contractId={contractId}
          closeCallBack={closeSelf} />, {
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
                checkOrganizeStampType(record, () => {
                  hasCanceled = true;
                  partyListModal && partyListModal.close();
                  _this.voContractList.refresh();
                });
              }}
          >关闭</Button>
        ],
        onCancel(a, b) {
          if (hasCanceled) return;
          hasCanceled = true;
          // 处理取消按钮的点击事件
          partyListModal && partyListModal.close();
          _this.voContractList.refresh();
        }
      })
}

// 检查是否存在企业签章
const checkOrganizeStampType = (record, callback) => {
  _this.$rest.post('/esign/checkOrganizeStampType/' + record.scontractId, {}, {}, 'mid').then(res => {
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

const handleModifyContractor = (row) => {
  if (row.signStatus === 'SIGN_COMPLETE') {
    Message.error('已签约的文件不允许修改签约人');
    return;
  }
  
  if (row.signStatus === 'CANCELED' && row.invalidationStamp === 'Y') {
    Message.error('已盖作废章的文件不允许修改签约人');
    return;
  }

  _this.$openModal(<ContractConfigList contractDocumentId={row.contractDocumentId} type={'edit'} context={'mid'} dataType={'DIY'} flushSameSignerInfo={true}></ContractConfigList>, {
    title: '修改签约人',
    width: '80%',
    defaultButton: true,
    onOk(modal, component, button) {
      modal.close();
      _this.voContractList.refresh();
    }
  })
}

// 修改签约通道
const handleChangeOnlineSign=(e,value,i)=>{
  const dataN = _this.voContractList.getData();
  dataN[i].onlineSigning = e.target.value;
  const list = [];
  let onlineSigning = e.target.value;
  if (onlineSigning === 'Esign') {
    onlineSigning = 'Y';
  } else if (onlineSigning === 'Offline') {
    onlineSigning = 'N';
  }
  list.push({
    onlineSigning: onlineSigning,
    contractDocumentId: e.currentTarget.id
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

// PDF预览
const previewPDF = (title, baseFileId) => {
  // 框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
}

// 上传签约文件
const onChangeUploadFile = (fileStatus, data) => {
    if (fileStatus === 'done') {
      if (data.response.code !== '00000000') {
        _this.$Message.error(data.response.msg);
      } else {
        _this.$Message.success('上传成功');
        _this.voContractList.refresh();
      }
    } else if (fileStatus !== 'uploading') {
        _this.$Message.error('上传失败');
    }
}



// 上传签约文件
const onChangeUploadSignFile = (fileStatus, data) => {
    if (fileStatus === 'done') {
      if (data.response.code !== '00000000') {
        _this.$Message.error(data.response.msg);
      } else {
        _this.$Message.success('上传成功，请检查签约方配置、签章配置是否正确！');
        _this.voContractList.refresh();
      }
    } else if (fileStatus !== 'uploading') {
        _this.$Message.error('上传失败');
    }
}

const _render = () => {
  return <div>
    <Fieldset legend="基本信息">
      <DetailInfo
        dataFormId="lawsuitstamp-baseInfo"
        dataReady={dataReady}
        contextPath="after"
        params={{ stampId: props.param.stampId }}
        reading = {props.readOnly}
      />
    </Fieldset>
    <Fieldset legend="关联案件">
      <DataTable
        dataFormId="lawsuitstamp-relationCase"
        formReady={relationFormReady}
        dataReady={relationDataReady}
        contextPath="after"
        selectionType="multiple"
        params={{ stampId: props.param.stampId }}
      />
    </Fieldset>
    <Fieldset legend="生成合同">
      <div style={{display: state.params.taskDefKey === 'task01' && !props.readOnly ? "" : "none"}}>
        <div class="textDiv t1">① 勾选合同</div>
        <ContractTemplateTable ref={contractTemplateTableRef} dataList={state.dataList}/>
        <div class="textDiv t2">② 生成合同</div>
        <Button type="primary" class="genContract" disabled={props.readOnly} onClick={genContract}>
          生成合同
        </Button>
      </div>
      <div class="textDiv t3" style={{display: state.params.taskDefKey === 'task01' && !props.readOnly ? "" : "none"}}>③ 确认签约合同信息</div>
      <DataTable
          dataFormId="lawsuitstamp-contract"
          formReady={contractFormReady}
          dataReady={contractDataReady}
          contextPath="after"
          selectionType="multiple"
          params={{stampId: props.param.stampId}}
      />
    </Fieldset>
    <Fieldset legend="用印申请">
      <DataTable
        dataFormId="lawsuitstamp-use"
        formReady={useFormReady}
        dataReady={useDataReady}
        contextPath="after"
        selectionType="multiple"
        params={{ stampId: props.param.stampId }}
      />
    </Fieldset>

  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  save,
  getBaseInfo,
  validateInfo,
  getRelationData,
  getContractList,
  getVoUseListData
})
</script>
<style lang='less'>
@import url(../../../../src/style/esign.less);
.genContract {
  margin-left: 25px;
}

.textDiv {
  margin-left: 25px;
}

.t1 {
  margin-top: 40px;
}

.t3 {
  margin-top: 40px;
}

.t2 {
  margin-bottom: 20px;
}
</style>
