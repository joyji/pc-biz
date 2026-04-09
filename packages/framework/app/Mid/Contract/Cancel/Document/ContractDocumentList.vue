<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import {
  fmtSignProgress,
  useFmtOnlineSigning,
  useFmtSignAsStatus,
  useFmtSignerName,
  useFmtSignerPhone,
  useFmtSignStatus
} from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件
import {EsignRecordList} from '@amix/components'
import {useAppStore} from '@/stores/app'
import {h} from 'vue';
import {Message} from '@amix/components/src/index'
import CancelSignerList from './CancelSignerList.vue';
import {refreshSignStatus, revockEsign, download, revockEsignExtra} from "@/hooks/useEsignApiHook";
import {onUnmounted} from "vue";//引入


const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId

let insThis = {};
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  taskDefKey: String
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
  if (props.taskDefKey === 'ContractCancelFlow_01') {
    insThis.voList.addButton([{
      name: '刷新签约状态',
      type: "primary",
      selectBind: true,
      onClick: refreshEsignStatus
    },{
      name: '下载',
      type: "primary",
      selectBind: true,
      onClick: downloadOpr
    }, {
      name: '签约撤销',
      title: '将选择文件对应的包全部撤销',
      type: "primary",
      onClick: handleRevockEsign
    }])
  }else{
    insThis.voList.addButton([{
      name: '刷新签约状态',
      type: "primary",
      selectBind: true,
      onClick: refreshEsignStatus
    },{
      name: '下载',
      type: "primary",
      selectBind: true,
      onClick: downloadOpr
    }])
  }

  insThis.voList.setColFixed(["operation"], "right");
  insThis.voList.setColFixed(['fileName'],'left')
};

const dataReady = (voList) => {
  insThis.voList = voList;
  //取字典数据
  let signStatusDic = insThis.voList.getColumnDict("signStatus");
  let onlineSigningDic = insThis.voList.getColumnDict('onlineSigning');

  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
    const uploadUrl = `/esign/uploadFile/${record.contractDocumentId}`;
    //线下签约
    if (record.onlineSigning == 'N') {
      return <div>
        <Upload
            action={uploadUrl}
            onChange={uploadOnChange}
            disabled={false}
            classType={'link'} name={'上传'} type={''} customDocumentSuffix={['.pdf']}/><br/>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>
    }else {
      return <div>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
      </div>
    }
  });

  //#region 字段格式化
  //签约方式
  insThis.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    if(!onlineSigningDic || onlineSigningDic.length==0) return '-';
    let vhtml=useFmtOnlineSigning(record.onlineSigning, onlineSigningDic, 'N');
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml });;
  });

  //原始文件
  insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.baseFileId) }}>{record.fileName}</a>
  });

  //最新文件
  insThis.voList.setColumnTemplate('lastFileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>{record.lastFileName}</a>
  });

  //签约状态
  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if(!signStatusDic || signStatusDic.length==0) return '-'
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName,'N');
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });

  // 是否发起撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  insThis.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.onlineSigning === 'Y' ? ((record.invalidationStamp === 'Y' || record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount) ? '是' : '否') : null;
  });
  //签署进度
  insThis.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.thirdCompleteCount / record.thirdSignCount);
    if (record.invalidationStamp === 'Y') {
      progress=1;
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
};


//刷新签约状态
const refreshEsignStatus = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  if (selectedRows.length < 1) {
    Message.warn('请选择一条数据');
    return;
  }
  refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

//下载
const downloadOpr = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.lastFileId) {
    fileIdList.push(item.lastFileId);
    }
  })
  download(_this, fileIdList, selectedRows[0].custName + '.zip', selectedRows[0].lastFileName);
}

//上传
const uploadOnChange = (handleType,file,obj) => {
  if(handleType=='done'){
    //判断是否触发了请求
    if (obj.fileList[0].response.code === '00000000') {
      _this.$Message.success('上传成功')
    }
    insThis.voList.refresh()
  }
}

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
    insThis.voList.refresh();
  })
}


const previewPDF = (title, baseFileId) => {
  //组件预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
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
          dataFormId="contractcancel-ContractDocumentList"
          formReady={formReady}
          contextPath="mid"
          dataReady={dataReady}
          selectionType='multiple'
          params={{
            contractId: props.contractId
          }}
        />
        :
        <CancelSignerList objectId={props.contractId} objectType={"CONTRACT"} dataSource={'main'} style={{ paddingTop: '45px' }}></CancelSignerList>
      }
    </div>
  )
}
</script>

<style lang="less">

@import url(../../../../../src/style/esign.less);

.ant-upload{
  span{
    font-size: 13px !important;
  }
}

</style>