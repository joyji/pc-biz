<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件

import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import { useAppStore } from '@/stores/app'
import {h, onUnmounted} from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
import SignerList from  './../../ESign/SignerList.vue';
import ContractConfigList from  './../Issue/ContractConfigList.vue';
import {refreshSignStatus, revockEsignExtra} from'@/hooks/useEsignApiHook'

const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId

let insThis = {};
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  dataSource: String,
  taskDefKey: String,
  readOnly: Boolean,
  getLesseeName:Function,
  tableRefreshAll:Function
})

const state = reactive({
  activeTabKey: 'Tab1'
})

onMounted(() => {
})

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = async (voList) => {
  insThis.voList = voList;
  if(!props.readOnly) {
    //新增、删除、刷新、推送签约、签约撤销、修改签约人、视角切换,放到列表上方；具体文件名称链接、签约方式、签约方配置、预览签约、操作记录按钮，在下面列表中。“
    if (props.taskDefKey == 'ContractSignFlow_01') {
      voList.addButton([{
        name: '切换签约方式',
        selectBind: true,
        onClick: changeOnlineSign
      }])
    }
  }
  voList.addButton([{
    name: '刷新签约状态',
    onClick: refreshEsignStatus
  },{
    name: '下载',
    selectBind: true,
    onClick: download
  }])
  if(!props.readOnly) {
    if(props.taskDefKey == 'ContractSignFlow_01'){
      voList.addButton([{
        name: '推送签约',
        title:'将选择文件对应的包全部推送',
        onClick: handlePushEsign
      }])
      if(props.dataSource == "mainSign"){
        voList.addButton([{
          name: '签约撤销',
          title:'将选择文件对应的包全部撤销',
          onClick: handleRevockEsign
        }])
      }
      voList.addButton([{
        name: '修改签约人信息',
        selectBind: true,
        onClick: modifyContractor
      },{
        name: '重新推送签约短信',
        onClick: resendSms
      }])
    }
  }
  insThis.voList.setColFixed(['fileName'],'left')
};

//推送签约
const handlePushEsign = () => {
  const rows = insThis.voList.getSelectedRows();
  if (rows.length == 0) {
    _this.$Message.error('请勾选一个或多个合同文本进行推送！');
    return;
  }
  let onlineSigningFlag = false;
  let signStatusFlag = false;
  let contractDocumentIdList = [];
  rows.forEach((row, index) => {
    if (row.onlineSigning !== "Y") {
      onlineSigningFlag = true;
      return;
    }
    if (row.signStatus !== "INIT" && row.signStatus !== "CANCELED" && row.signStatus !== "FAILED") {
      signStatusFlag = true;
      return;
    }
    contractDocumentIdList.push(row.contractDocumentId);
  })

  if(onlineSigningFlag){
    _this.$Message.error('请选择线上签约的合同进行推送。');
    return;
  }
  if(signStatusFlag){
    _this.$Message.error('只能选择推送失败或已撤销的数据进行操作。');
    return;
  }

  _this.$rest.post('/esign/getSignBatchCountExtra',  contractDocumentIdList,undefined,"mid").then(res => {
    if (res) {
      _this.$Modal.confirm({
        title: '提示',
        content: '将文件所属批次内[' + res.data + ']个文件全部推送签约，是否确认？',
        onOk: () => {
          pushSign(rows);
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
  let signOrderList = [];
  rows.forEach((row, index) => {
    if(!signOrderList.contains(row.signOrder)){
      signOrderList.push(row.signOrder);
    }
  })
  _this.$openLoading('签约推送中。。。')
  _this.$rest.post('/esign/pushSignExtra', {
    objectId: rows[0].objectId,
    objectType: rows[0].objectType,
    documentType: rows[0].documentType,
    signOrderList: signOrderList
  },undefined,"mid").then(res => {
    if (res.data) {
      if (res.data.result) {
        Message.info('电签推送成功')
      } else {
        _this.$Notify.error('电签推送失败: ' + res.data.msg)
      }
    } else {
      _this.$Notify.error('电签推送失败: ' + res.msg)
    }
    _this.$closeLoading()
    props.tableRefreshAll && props.tableRefreshAll()
  }).catch(error => {
    // 处理异常
    _this.$Message.error(error.message);
    _this.$closeLoading()
  })
}

//签约撤销
const handleRevockEsign = () => {
  const rows = insThis.voList.getSelectedRows();
  if (rows.length == 0) {
    _this.$Message.error('请勾选一个或多个合同文本进行撤销！');
    return;
  }
  let onlineSigningFlag = false;
  let signStatusFlag = false;
  let signOrderList = [];
  let contractDocumentIdList = [];
  rows.forEach((row, index) => {
    if (row.onlineSigning !== "Y") {
      onlineSigningFlag = true;
      return;
    }
    if (row.signStatus !== "INIT" && row.signStatus !== "SIGNING" && row.signStatus !== "SIGN_COMPLETE") {
      signStatusFlag = true;
      return;
    }
    if(!signOrderList.contains(row.signOrder)){
      contractDocumentIdList.push(row.contractDocumentId);
      signOrderList.push(row.signOrder);
    }
  })

  if(onlineSigningFlag){
    _this.$Message.error('请选择线上签约的合同进行撤销。');
    return;
  }
  if(signStatusFlag){
    _this.$Message.error('只能选择签约中或签约完成的数据进行操作。');
    return;
  }

  revockEsignExtra(_this, contractDocumentIdList, ()=>{
    props.tableRefreshAll && props.tableRefreshAll();
  })
}

//刷新签约状态
const refreshEsignStatus = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  if (selectedRows.length != 1) {
    Message.warn('请选择一条数据');
    return;
  }
  refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

//修改签约人
const modifyContractor = () => {
  const rows = insThis.voList.getSelectedRows();
  const row = rows[0];
  if (rows.length > 1) {
    _this.$Message.error('最多选中一条记录！');
    return;
  }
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

  _this.$openModal(<ContractConfigList contractDocumentId={rows[0].contractDocumentId} type={'edit'} fileId={rows[0].fileId} baseFileId={rows[0].lastBaseFileId} flushSameSignerInfo={true}/>, {
    title: '修改签约人',
    defaultButton: true,
    onOk: (modal, component, but) => {
      modal.close()
      insThis.voList.refresh();
    },
    onCancel: (modal, component) => {
    }
  })
}

//重新推送签约短信
const resendSms = () => {
    _this.$Modal.confirm({
      title: '提示',
      content: '请确认是否重新给签约人发送签约短信？',
      onOk: () => {
        _this.$openLoading('重新推送签约短信中。。。')
        _this.$rest.post('/esign/resendSms', {
          contractId: props.contractId,
          dataSource: props.dataSource
        },undefined,"mid").then(res => {
          _this.$Message.info('重新推送签约短信成功');
          props.tableRefreshAll && props.tableRefreshAll()
          _this.$closeLoading()
        }).catch(err => {
          // 处理异常
          _this.$Message.error('重新推送签约短信失败 '+err.message);
          _this.$closeLoading()
        })
      }
    });
}

//下载
const download = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  const lesseeName = props.getLesseeName();
  if (selectedRows.length > 1) {
    const fileIds = selectedRows.map((row) => row.lastFileId)
    const params = {
      'fileIds':fileIds,
      'downloadName':lesseeName+'.zip'
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    return;
  }
  _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRows[0].lastFileId}`, 'get' ,{},{},{},'config');
}

//上传
const uploadOnChange = (handleType,file,obj) => {   
    if(handleType=='done'){
      //判断是否触发了请求    
        _this.$Message.success('上传成功')
       insThis.voList.refresh()
    }
  }
const previewPDF = (fileName, fileId) => {
  _this.$previewDocument({fileId:fileId,fileName:fileName});
}

const styleObj={display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};
const dataReady = (voList) => {
  insThis.voList = voList;
  //取字典数据
  let signStatusDic = insThis.voList.getColumnDict("signStatus");
  let onlineSigningDic = insThis.voList.getColumnDict('onlineSigning');

  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
    const uploadUrl=`/esign/uploadFile/${record.contractDocumentId}`;
    if(!props.readOnly && (props.taskDefKey == 'ContractSignFlow_01' || props.taskDefKey == 'ContractSignFlow_03' || props.taskDefKey == 'ContractSignFlow_06') && record.onlineSigning == 'N'){
      return <div>
        <Upload
            action={uploadUrl}
            onChange={uploadOnChange}
            disabled={false}
            classType={'link'} name={'上传'} type={''} customDocumentSuffix={['.pdf']}/><br />
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>
    } else {
      return <div>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>
    }
  });

  //#region 字段格式化
  //签约方式
  insThis.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    if(!onlineSigningDic || onlineSigningDic.length==0) return '-';
    var readOnlyFlag = 'N';
    if(!props.readOnly && props.taskDefKey == 'ContractSignFlow_01') {
      if(record.signStatus === 'CANCELED' || record.onlineSigning === 'N'){
        readOnlyFlag = 'Y';
      }
    }
    let vhtml=useFmtOnlineSigning(record.onlineSigning, onlineSigningDic, readOnlyFlag);
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml ,onChange:(e,value)=>handleChangeOnlineSign(e,value,i)});;
  });
  insThis.voList.setColumnWidth(['fileName','lastFileName'],'200px');
  //原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};

    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => {previewPDF(record.fileName, record.fileId) }}>{text}</a>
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

  //签约状态
  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if(!signStatusDic || signStatusDic.length==0) return '-'
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });

  // 是否发起撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  insThis.voList.setCellStyle(insThis.voList.getData().filter(item=>item.isCancel=='Y'),'isCancel',{background:'#FEF7E9'})
  // 客商是否签毕
  insThis.voList.setColumnTemplate('signComplete', (text, record, i) => {
    if(record.onlineSigning != "Y"){
      return " ";
    }
    return record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });
  //签署进度
  insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.totalSignCount === 0 ? 0 : parseFloat(record.totalCompleteCount / record.totalSignCount);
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

  //待签约合同文件清单表格签约方式,若有一个是线下，签约报告基本信息必填
  renderContractDocumentListRequired();

  //#endregion

  insThis.voList.setColFixed(["operation"], "right");
  insThis.voList.setColFixed(["tplSubclass","tplName"], "left");
};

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

const renderContractDocumentListRequired  = () => {
  if(props.dataSource == "mainSign"){
    let dataN = insThis.voList.getData();
  }
}

const handleChangeOnlineSign=(e,value,i)=>{
  let dataN = insThis.voList.getData();
  dataN[i]['onlineSigning'] = e.target.value;
  if(props.dataSource == "mainSign"){
  }
  var list = [];
  list.push({
    onlineSigning: e.target.value,
    contractDocumentId: e.currentTarget.id
  });
  _this.$rest.post('/esign/updateOnlineSigning', list,undefined,"mid").then(ret => {
    if (ret.data) {
      Message.success('操作成功');
      props.tableRefreshAll && props.tableRefreshAll();
    }
  }).catch(e=>{
    Message.error(e.message);
  })
}

const changeOnlineSign = () => {
  var list = [];
  const rows = insThis.voList.getSelectedRows();
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    if (row.signStatus !== "INIT" && row.signStatus !== "CANCELED" && row.signStatus !== "FAILED"  && row.onlineSigning !== "N") {
      _this.$Message.error('只能选择签约状态为已撤销或空的数据进行操作。');
      return;
    }
    var onlineSigning = 'Y';
    if(row.onlineSigning == "Y"){
      onlineSigning = 'N';
    }
    list.push({
      onlineSigning: onlineSigning,
      contractDocumentId: row.contractDocumentId
    });
  }

  _this.$rest.post('/esign/updateOnlineSigning', list,undefined,"mid").then(ret => {
    if (ret.data) {
      Message.success('操作成功');
      props.tableRefreshAll && props.tableRefreshAll();
    }
  }).catch(e=>{
    Message.error(e.message);
  })
}

const tableRefresh = () => {
  insThis.voList.refresh();
};

const onTabChange = (key) => {
  state.activeTabKey = key
}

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
          dataFormId={props.dataSource == "mainSign"?"contractsign-ContractDocumentSignList":"contractsign-ContractDocumentCancelList"}
          formReady={formReady}
          dataReady={dataReady}
          contextPath="mid"
          selectionType='multiple'
          pageSize={0}
          reading={props.readOnly}
          saveMessageEnable={false}
          params={{
            contractId: props.contractId
          }}
        />
        :
        <SignerList objectId={props.contractId} objectType={"CONTRACT"} dataSource={props.dataSource} style={{ paddingTop: '45px' }}></SignerList>
      }
    </div>
  )
}

defineExpose({
  tableRefresh
})

</script>

<style lang="less">

@import url(../../../../src/style/esign.less);

.ant-upload{
  span{
    font-size: 13px !important;
  }
}

</style>