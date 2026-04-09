<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import {refreshSignStatus, revockEsign, download} from'@/hooks/useEsignApiHook'
import dayjs from "dayjs"; //引入日期格式插件
// import RecordList from '../RecordList.vue';
import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import { useAppStore } from '@/stores/app'
import { h, inject,onMounted} from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
import SignerList from '../SignerList';
import ContractConfigList from '../../Contract/Issue/ContractConfigList';
const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})
const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
let insThis={};
const props = defineProps(["diyApplyId", "saveDataWithNoCheck", "taskKey", "readOnly", "param"])
const emit=defineEmits(['init','getFormDetail']);// init 事件，用来动态初始化列表是否有数据，并在需要的时候，把结果通知到父页面

const state = reactive({
  W:0,
  activeTabKey: 'Tab1',
  detailInfo:null//保存头部form信息
})


const formReady = async (voList) => {
  insThis.voList = voList;
  //新增、删除、刷新、推送签约、签约撤销、修改签约人、视角切换,放到列表上方；具体文件名称链接、签约方式、签约方配置、预览签约、操作记录按钮，在下面列表中。“
  // 发起岗
  if (!props.readOnly && props.taskKey === '_01') {
    voList.addButton([{
      name: '新增',
      type:'primary',
      onClick: handleUpload
    }, {
      name: '删除',
      selectBind: true,
      type:'primary',
      onClick: handleDelete
    }, {
      name: '修改签约人',
      selectBind: true,
      type:'primary',
      onClick: handleModifyContractor
    }, {
      name: '签约方式切换',
      selectBind: true,
      type:'primary',
      onClick: handleChangeSigningStatus
    }, {
      name: '刷新签约状态',
      selectBind: true,
      onClick: handlerRefresh
    }, {
      name: '下载',
      selectBind: true,
      onClick: handleDownload
    }]
    )
  } else if (!props.readOnly && props.taskKey === '_05') {
    voList.addButton([{
      name: '推送签约',
      title: '将选择文件对应的包全部推送',
      type:'primary',
      onClick: handlePushEsign
    }, {
      name: '签约撤销',
      title: '将选择文件对应的包全部撤销',
      type:'primary',
      onClick: handleRevockEsign
    }, {
      name: '修改签约人',
      selectBind: true,
      onClick: handleModifyContractor
    }, {
      name: '签约方式切换',
      selectBind: true,
      type:'primary',
      onClick: handleChangeSigningStatus
    }, {
      name: '刷新签约状态',
      selectBind: true,
      classType:'secondary',
      onClick: handlerRefresh
    }, {
      name: '下载',
      selectBind: true,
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


// 刷新签约状态
const handlerRefresh = () => {
    const selectedRows = insThis.voList.getSelectedRows();
    refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

// 签约方式切换
const handleChangeSigningStatus = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let datas = [];
  let checkStatus = true;
  // 如果是05岗不允许中线下切换到线上
  if (props.taskKey === '_05') {
    let offlineCount = selectedRows.filter(item => item['onlineSigning'] == 'N');
    if (offlineCount && offlineCount.length > 0) {
      Message.error('签约方式不支持切换为线上。');
      return;
    }
  }
  selectedRows.forEach(item => {
    datas.push({
        onlineSigning: item['onlineSigning'] === 'Y' ? 'N' : 'Y',
        contractDocumentId: item['contractDocumentId']
    });
    if (item['onlineSigning'] === 'Y' && item.signStatus !== 'INIT' 
      && item.signStatus !== 'CANCELED'  
      && item.signStatus !== 'FAILED' ) {
        checkStatus = false;
        return;
    }
  });
  
  if (!checkStatus) {
    Message.error('签约中、已签约、撤销中的合同文本无法切换签约方式！');
    return;
  }
  selectedRows.forEach(item => {
    _this.$rest.post('/esign/updateOnlineSigning', datas, undefined,"mid").then(res => {
        if(res.code === '00000000') {
          insThis.voList.refresh();
        } else {
            _this.$Message.error('更新签约方式失败！')
        }
      }).catch(error => {
        console.log(error.message);
          // 处理异常
        _this.$Message.error(err.message || err ||'更新失败')
      })
  })
}

//删除
const handleDelete = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      let checkStatus = true;
      selectedRows.forEach((item, index) => {
        if (item.signStatus !== 'INIT' 
          && item.signStatus !== 'CANCELED'  
          && item.signStatus !== 'FAILED' ) {
            checkStatus = false;
            return;
        }
      })
      if (!checkStatus) {
        Message.error('只能删除签约状态为：待推送/已撤销/推送失败/空的合同文件。');
        return;
      }
      
      insThis.voList.deleteRows(selectedRows).then(res => {
        if (res) {
          insThis.voList.refresh();
        }
      })
      //通知头部form组件，更新状态        
    }
  });
}

//推送签约
const handlePushEsign = () => {
  const selectedRows = insThis.voList.getSelectedRows();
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
    objectId: props.diyApplyId,
    objectType: 'DIY',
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
    insThis.voList.refresh();
  }).catch(error => {
    // 处理异常
    _this.$Message.error(error.message);
    _this.$closeLoading()
  })
}

//签约撤销
const handleRevockEsign = () => {
  const rows = insThis.voList.getSelectedRows();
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
    insThis.voList.refresh();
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

//修改签约人
const handleModifyContractor = () => {
  const row = insThis.voList.getSelectedRow();
  if(row.onlineSigning != "Y"){
    Message.error('线下签约的文件无需修改签约人');
    return;
  }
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
      tableRefresh();
      modal.close();
    }
  })
}

//下载
const handleDownload = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.fileId) {
    fileIdList.push(item.fileId);
    }
  })
  _this.$emit('getFormDetail',()=>{
    download(_this, fileIdList, state.detailInfo.keywordName + '.zip', selectedRows[0].lastFileName);
  });
}

//上传文件回调
const saveData = (fileStatus) => {
  if (fileStatus === true) {
    tableRefresh();
    if (modalEntity) modalEntity.close();    

    saveFormDataWithNoCheck();//保存表单的部分字段，不需要校验
  }
}

//刷新 form 表单详情数据
const refreshDetailInfo = (info) => {
  state.detailInfo=info;
}

//保存表单的部分字段，不需要表单校验
const saveFormDataWithNoCheck=()=>{
  props.saveDataWithNoCheck();
}


const esignUploadRef = ref({});
let modalEntity = null;//新增签约文件 弹层对象

let signOrder = 1;
//新增签约文件
const handleUpload = () => {    

  _this.$emit('getFormDetail',()=>{

    if(state.detailInfo && !state.detailInfo.background ){
    _this.$Message.error('请先选择应用场景');
    return;
  }
  if(state.detailInfo && !state.detailInfo.keywordName ){
    const msg=state.detailInfo.background =='OTHER'?'输入':'选择'
    _this.$Message.error(`请先${msg}关键字`);
    return;
  }
  let showBeforeRent=state.detailInfo.background=='CONTRACT';
  // const contractNumber=state.detailInfo.background=='CONTRACT'?state.detailInfo.keywordCode:'';//关联的业务合同编号
  //获取默认的签约顺序
  _this.$rest.get(`/esign/diy/getDiySignOrder/${props.diyApplyId}`,{},undefined,"mid")
    .then(res => {
      if (res) {
        signOrder = res.data || 1;
        modalEntity = _this.$openModal(
          <EsignUpload 
            disableSortOrder={true} 
            param={{ diyApplyId: props.diyApplyId}} 
            actionUrl={'/esign/diy/uploadFile'} 
            context={'mid'} 
            disableOnlineSigning={false} 
            ref={esignUploadRef} 
            saveCallBack={saveData} 
            signOrder={signOrder} 
            showBeforeRent={showBeforeRent}
            onlineSigningWithLock={false}
            accept={['.pdf','.doc','.docx']}>
          </EsignUpload>, {
          title: '新增合同文件',
          width: '480px',
          defaultButton: true,
          onOk(modal, component, button) {
            esignUploadRef.value.uploadFile(false);//参数：false,不提示 "上传成功"
          }
        })
      } else {
        _this.$Message.error(langData.base.appframe.common.saveFailed)
      }
    })
    .catch(error => {
      // 处理异常
      console.log('getDiySignOrder error:', error);
    })
  });
 

}

const previewPDF = (title, baseFileId) => {
  //框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
   _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
  //组件预览方式 
  // const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  // _this.$flexTabs.open(title, "Mid/ESign/PreviewPdf", { pdfUrl: pdfUrl })
}


const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'200px'};

const dataReady = (voList) => {
  insThis.voList = voList;

  //把最新的列表数据传递到form  
  let len=insThis.voList.getData().length;
  _this.$emit('init',len==0);

  let signStatusDic = insThis.voList.getColumnDict("signStatus");

  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
    if (record['onlineSigning'] !== 'Y') {
      if (!props.readOnly && props.taskKey === '_01') {
        return <div>
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
          <Upload action={`/esign/replaceSignFile/${record.contractDocumentId}`} contextPath={'mid'}
                  onChange={uploadCallbackSignFile}
                  classType={'link'} name={'上传'}
                  customDocumentSuffix={['.pdf', '.doc', '.docx']} />
        </div>;
      } else {
        return <div>
          <a onClick={() => handleShowRecord(record)}>操作记录</a>
        </div>;
      }
    } else if (!props.readOnly && props.taskKey === '_01') {
      return <div>
        <a onClick={() => handleShowSignerList(record)}>签约方配置</a><br />
        <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>;
    } else if (!props.readOnly && props.taskKey === '_05' && (record.signStatus === 'INIT' 
      || record.signStatus === 'CANCELED' 
      || record.signStatus === 'FAILED')) {
      return <div>
        <a onClick={() => handleShowSignerList(record)}>签约方配置</a><br />
        <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>;
    } else {
      return <div>
        <a onClick={() => previewEsignPosition(record)}>预览签章</a><br />
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>;
    }
  });

  //#region 字段格式化

  //签约顺序
  insThis.voList.setColumnTemplate('signOrder', (text, record, i) => {
    if (record['onlineSigning'] === 'Y') {
      return text;
    } else {
      return ' ';
    }
  });

  insThis.voList.setColumnWidth(['fileName','lastFileName'],'200px');
  //原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i,e) => {       
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
      <AutoTooltip title={text}>
        <a style={style} onClick={() => {previewPDF('在线查看', record.baseFileId) }}>{text}</a>
      </AutoTooltip>
    );
  });

  //最新文件
  insThis.voList.setColumnTemplate('lastFileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
      <AutoTooltip title={text}>
        <a style={style} onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>
          {text}
        </a>
      </AutoTooltip>
    );
  });

  //签约状态
  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return (
      <AutoTooltip title={record.pushMsg}>
        <div class="signStatus" innerHTML={vhtml} />
      </AutoTooltip>
    );
  });

  // 是否发起过撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
    if (record['onlineSigning'] === 'Y') {
      let val= text === 'Y' ? '是' : '否';
      return h("div", { class:text === 'Y'? "highLightCell":'', innerText: val });
    } else {
      return ' ';
    }
  });

  // 客商是否签毕
  insThis.voList.setColumnTemplate('signComplete', (text, record, i) => {
    if (record['onlineSigning'] === 'Y') {
      return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
    } else {
      return ' ';
    }
  });

  //签署进度
  insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {

    let progress = parseFloat(record.totalCompleteCount / record.totalSignCount);

    if (record.totalSignCount === null || record.totalSignCount === 0){
      progress = parseFloat(0);
    }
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

  //#endregion
  insThis.voList.setColFixed(["operation"], "right");

};

let partyListModal = null;//签约方弹层对象
const closeSelf = () => {
  if (partyListModal) {
    partyListModal.close();
  }
}
//签约方配置列表
const handleShowSignerList = (record) => {
  let hasCanceled = false;
  let dataFormId = "esign-ESignSignatoryConfigList";
  _this.$emit('getFormDetail', () => {
    let contractId = '';
    if (state.detailInfo && state.detailInfo.background && state.detailInfo.background === 'CONTRACT') {
      contractId = state.detailInfo.keywordCode;
    }

    partyListModal = _this.$openModal(
      <ContractPartyList 
        contractDocumentId={record.contractDocumentId} 
        baseFileId={record.baseFileId} 
        dataFormId={dataFormId} 
        contractId = {contractId}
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
  })
}

//预览签章
const previewEsignPosition = (record) => {
  const info= {
      contractDocumentId: record.contractDocumentId,//合同ID
      baseFileId: record.baseFileId,//文件baseFileID
      context: 'mid',
      isView: true,//预览
      custUpload: 'Y',//自定义上传文件
      noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info)));   
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`))
}


const uploadCallbackSignFile = (status, ret) => {
  if (status === 'done') {
    _this.$Message.success('上传成功')
    insThis.voList.refresh()
  }
  if (status === 'error') {
    insThis.voList.error('上传失败')
    insThis.voList.refresh()
  }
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

//检查是否存在企业签章
const checkOrganizeStampType = (record, callback) => {
  _this.$rest.post('/esign/checkOrganizeStampType/' + record.contractDocumentId, {},undefined,"mid").then(res => {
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

const tableRefresh = () => {
  insThis.voList.refresh();
};

const onTabChange = (key) => {
  state.activeTabKey = key
}
//签署方视角列表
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
          ref={instance => insThis.establish = instance}
          dataFormId="esign-DiyApplyDocumentList"
          formReady={formReady}
          contextPath="mid"
          dataReady={dataReady}
          selectionType='multiple'
          params={{ diyApplyId: props.diyApplyId }}
        />
        :
        <SignerList objectId={props.diyApplyId} objectType={"DIY"} dataSource={''} style={{ paddingTop: '45px' }}></SignerList>
      }
    </div>
  )
}

defineExpose({
  refreshDetailInfo
})
</script>

<style lang="less">
@import url(../../../../src/style/esign.less);
</style>