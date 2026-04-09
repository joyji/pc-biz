<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件

import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import { useAppStore } from '@/stores/app'
import { h } from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
import SignerList from  './../../../ESign/SignerList.vue';
import SignerConfigList from  './../../../ESign/SignerConfigList.vue';

const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  taskDefKey: String
})

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.setColFixed(["fileName"], "left");
};





const dataReady = (voList) => {
  _this.voList = voList;
  //取字典数据
  let signStatusDic = _this.voList.getColumnDict("signStatus");
  let onlineSigningDic = _this.voList.getColumnDict('onlineSigning');

  //#region 字段格式化
  //签约方式
  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    if(!onlineSigningDic || onlineSigningDic.length==0) return '-';
    let vhtml=useFmtOnlineSigning(record.onlineSigning, onlineSigningDic, 'N');
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml ,onChange:(e,value)=>handleChangeOnlineSign(e,value,i)});;
  });

  //原始文件
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.baseFileId) }}>{record.fileName}</a>
  });

  //最新文件
  _this.voList.setColumnTemplate('lastFileName', (text, record, i) => {
    return <a onClick={() => { previewPDF('在线查看', record.lastBaseFileId) }}>{record.lastFileName}</a>
  });

  //签约状态
  _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
    if(!signStatusDic || signStatusDic.length==0) return '-'
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  });

  // 是否发起撤销
  _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  _this.voList.setColumnTemplate('signComplete', (text, record, i) => {
    return record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
  });
  //签署进度
  _this.voList.setColumnTemplate('signProgress', (text, record, i) => {
    let progress = record.thirdSignCount === 0 ? 0 : parseFloat(record.thirdCompleteCount / record.thirdSignCount);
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
  //#endregion
};

const previewPDF = (title, baseFileId) => {
  //组件预览方式
  const pdfUrl = config.baseUrl + `mid/esign/download/${baseFileId}`;
  _this.$flexTabs.open(title, "Mid/ESign/PreviewPdf", { pdfUrl: pdfUrl })
}

const getSelectedRow = () => {
  return _this.voList.getSelectedRow();
}

const render = () => {
  return (
      <DataTable
          dataFormId="contractchange-ContractDocumentSingleList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="mid"
          params={{
            contractId: props.contractId
          }}
      />
  )
}
defineExpose({
  getSelectedRow
})
</script>

<style lang="less">

@import url(../../../../../src/style/esign.less);

.ant-upload{
  span{
    font-size: 13px !important;
  }
}

</style>