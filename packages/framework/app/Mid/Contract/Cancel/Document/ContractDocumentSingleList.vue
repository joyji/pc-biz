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

const store = useAppStore()
const {_prefix} = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy
const props = defineProps({
  contractId: String,
  taskDefKey: String
})

const state = reactive({
  activeTabKey: 'Tab1'
})

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
  if (props.taskDefKey === 'ContractCancelFlow_01') {
    _this.voList.addButton([{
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
      type: "primary",
      onClick: handleRevockEsign
    }])
  }else{
    _this.voList.addButton([{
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
  _this.voList.setColFixed(["operation"], "right");
  _this.voList.setColFixed(["fileName"], "left");

};


const dataReady = (voList) => {
  _this.voList = voList;
  //取字典数据
  let signStatusDic = _this.voList.getColumnDict("signStatus");
  let onlineSigningDic = _this.voList.getColumnDict('onlineSigning');

  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    const uploadUrl = `/esign/uploadFile/${record.contractDocumentId}`;
    if (record.onlineSigning == 'N') {
      return <div>
        <Upload
            action={uploadUrl}
            onChange={uploadOnChange}
            disabled={false}
            classType={'link'} name={'上传'} type={''} customDocumentSuffix={['.pdf']}/><br/>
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
  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    if (!onlineSigningDic || onlineSigningDic.length == 0) return '-';
    let vhtml = useFmtOnlineSigning(record.onlineSigning, onlineSigningDic, 'N');
    return h("div", {
      class: "onlineSigning",
      id: record.contractDocumentId,
      innerHTML: vhtml,
      onChange: (e, value) => handleChangeOnlineSign(e, value, i)
    });
    ;
  });

  //原始文件
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return <a onClick={() => {
      previewPDF('在线查看', record.baseFileId)
    }}>{record.fileName}</a>
  });

  //最新文件
  _this.voList.setColumnTemplate('lastFileName', (text, record, i) => {
    return <a onClick={() => {
      previewPDF('在线查看', record.lastBaseFileId)
    }}>{record.lastFileName}</a>
  });

  //签约状态
  _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if (!signStatusDic || signStatusDic.length == 0) return '-'
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", {class: "signStatus", innerHTML: vhtml});
  });

  // 是否发起撤销
  _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.onlineSigning === 'Y' ? ((record.invalidationStamp === 'Y' || record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount) ? '是' : '否') : null;
  });
  //签署进度
  _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.thirdCompleteCount / record.thirdSignCount);
    if (record.invalidationStamp === 'Y') {
      progress=1;
    }
    let vhtml = fmtSignProgress(progress, record.onlineSigning)
    return h("div", {class: "signProgress", innerHTML: vhtml});
  });
  //签署方概览
  _this.voList.setColumnTemplate("signAs", (text, record, i) => {
    let vhtml = useFmtSignAsStatus(record.signAs, record.onlineSigning);
    return h("div", {class: "signAs", innerHTML: vhtml});
  });
  //签约人
  _this.voList.setColumnTemplate("signerName", (text, record, i) => {
    let vhtml = useFmtSignerName(record.signerName, record.onlineSigning);
    return h("div", {class: "signAs", innerHTML: vhtml});
  });
  //签约人手机号
  _this.voList.setColumnTemplate("signerPhone", (text, record, i) => {
    let vhtml = useFmtSignerPhone(record.signerPhone, record.onlineSigning, ';', "Y"); //Y :手机号脱敏，N：不脱敏
    return h("div", {class: "signAs", innerHTML: vhtml});
  });
  //创建时间
  _this.voList.setColumnTemplate("createdTime", (text, record, i) =>
      dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );
  //#endregion
};


//刷新签约状态
const refreshEsignStatus = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length != 1) {
    Message.warn('请选择一条数据');
    return;
  }
  refreshSignStatus(_this, selectedRows[0].contractDocumentId, selectedRows[0].signStatus, tableRefresh);
}

//下载
const downloadOpr = () => {

  const selectedRows = _this.voList.getSelectedRows();
  let fileIdList = [];
  selectedRows.forEach((item, index) => {
    if (item.lastFileId) {
    fileIdList.push(item.lastFileId);
    }
  })
  download(_this, fileIdList, selectedRows[0].custName + '.zip', selectedRows[0].lastFileName);
}

//上传
const uploadOnChange = (handleType, file, obj) => {
  if (handleType == 'done') {
    //判断是否触发了请求
    _this.voList.refresh()
  }
}

const previewPDF = (title, baseFileId) => {
  //组件预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
}

const handleRevockEsign = () => {
  const rows = _this.voList.getSelectedRows();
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
    _this.voList.refresh();
  })
}

//操作记录
const handleShowRecord = (record) => {
  let dataFormId = "esign-ESignRecordList";
  _this.$openModal(<EsignRecordList contractDocumentId={record.contractDocumentId} dataFormId={dataFormId}/>, {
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

const render = () => {
  return (
      <div class={`${_prefix}-custTable`}>

        <div class={`${_prefix}-custTabs`}>
          <div class={`${_prefix}-tabBox`}>
            <span class={state.activeTabKey == 'Tab1' ? 'active' : ''}
                  onClick={() => onTabChange('Tab1')}>文件视角</span>
            <span class={state.activeTabKey == 'Tab2' ? 'active' : ''}
                  onClick={() => onTabChange('Tab2')}>签署方视角</span>
          </div>
        </div>
        {state.activeTabKey == 'Tab1' ?
            <DataTable
                dataFormId="contractcancel-ContractDocumentSingleList"
                formReady={formReady}
                dataReady={dataReady}
                contextPath="mid"
                selectionType='multiple'
                params={{
                  contractId: props.contractId
                }}
            />
            :
            <CancelSignerList objectId={props.contractId} objectType={"CONTRACT"} dataSource={'danFang'}
                              style={{paddingTop: '45px'}}></CancelSignerList>
        }
      </div>
  )
}
</script>

<style lang="less">

@import url('../../../../../src/style/esign.less');

.ant-upload {
  span {
    font-size: 13px !important;
  }
}

</style>