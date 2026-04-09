<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {useFmtOnlineSigning,fmtSignProgress,useFmtSignAsStatus,useFmtSignerName,useFmtSignerPhone,useFmtSignStatus} from'@/hooks/useEsignHook'
import {refreshSignStatus, download} from'@/hooks/useEsignApiHook'
import dayjs from "dayjs"; //引入日期格式插件
import { Modal, rest, Message } from '@amix/components/src/index'
import {Select} from 'ant-design-vue'
import RecordList from '../RecordList';
import SignerList from '../SignerList.vue';
import ContractConfigList from '../../Contract/Issue/ContractConfigList';
const { _prefix } = inject('GLOBAL_CONFIG', {})
let insThis = {};
let _this  = getCurrentInstance().proxy
const props = defineProps(["contractId", "contractApplyId", "getCustName"])
import {onUnmounted} from "vue";//引入
const state = reactive({
  activeTabKey: 'Tab1',
  detailInfo:null//保存头部form信息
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
    voList.addButton([{
      name: '刷新签约状态',
      onClick: handlerRefresh
    },{
      name: '下载',
      selectBind: true,
      onClick: handleDownload
    }]
  )
  insThis.voList.setColFixed(['fileName'],'left')
};

// 下载
const handleDownload = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.fileId) {
        fileIdList.push(item.fileId);
    }
  })
  download(_this, fileIdList, props.getCustName() + '.zip', selectedRows[0].lastFileName);
}

const handleShowRecord = (record) => {
  _this.$openModal(<RecordList />, {
      contractDocumentId: record.contractDocumentId,
      title: '操作记录',
      width:'50%',
      defaultButton: false
  })
}

// 修改签约人信息
const handleShowSignerList = (record)=> {
  if(record.onlineSigning != "Y"){
    Message.error('线下签约的文件无需修改签约人');
    return;
  }
  if (record.signStatus === 'SIGN_COMPLETE') {
    Message.error('已签约的文件不允许修改签约人');
    return;
  }
  if (record.signStatus === 'SIGNING') {
    Message.error('签约中的文件不允许修改签约人');
    return;
  }
  if (record.signStatus === 'CANCELED') {
    Message.error('已盖作废章的文件不允许修改签约人');
    return;
  }
  _this.$openModal(<ContractConfigList contractDocumentId={record.contractDocumentId} type={'edit'} context={'mid'} dataType={'DIY'} ></ContractConfigList>, {
    title: '修改签约人',
    width: '80%',
    defaultButton: true,
    onOk(modal, component, button) {
    }
  })
}


// 刷新签约状态
const handlerRefresh = () => {
    const selectedRows = insThis.voList.getSelectedRows();
    if (selectedRows.length == 0) {
        Message.error('请选择需要刷新的数据');
        return;
    }
    refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

const styleObj={display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};

const dataReady = (voList) => {
  insThis.voList = voList;

  let signStatusDic = insThis.voList.getColumnDict("signStatus");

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

  insThis.voList.setColumnTemplate('signStatus', (text, record, i) => {
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });
  // 是否发起撤销
  insThis.voList.setColumnTemplate('isCancel', (text, record, i) => {
     return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  insThis.voList.setColumnTemplate('thirdComplete', (text, record, i) => {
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
    let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning,';',"Y"); //Y :手机号脱敏，N：不脱敏
    return h("div", { class: "signAs", innerHTML: vhtml });
  });
  //创建时间 
  insThis.voList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );
 
  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
     return <div>
        <a onClick={() => handleShowSignerList(record)}>修改签约人信息</a><br/>
        <a onClick={() => handleShowRecord(record)}>操作记录</a>
    </div>;
  });
};

const previewPDF = (title, baseFileId) => {
  //框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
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
          dataFormId="esign-ContractDocumentList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="mid"
          selectionType='multiple' 
          pageSize={10}
          params = {{contractId: props.contractId, contractApplyId: props.contractApplyId}}
        />
        :
        <SignerList objectId={props.contractId} objectType={'CONTRACT'} dataSource={'main'} style={{ paddingTop: '45px' }}></SignerList>
      }
    </div>
  )
}
</script>

<style lang="less">
@import url(../../../../src/style/esign.less);
</style>
