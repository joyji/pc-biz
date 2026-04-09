<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件
// import RecordList from '../RecordList.vue';
import { EsignRecordList, EsignUpload, ContractPartyList, Tabs } from '@amix/components'
import { useAppStore } from '@/stores/app'
import { h } from 'vue';
import { Modal, rest, Message } from '@amix/components/src/index'
const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

const activeTabId = store.activeTabId


let _this  = getCurrentInstance().proxy;
const props = defineProps(["diyCancelApplyId"])

const state = reactive({
  activeTabKey: 'Tab1'
})


onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
};

const previewPDF = (title, baseFileId) => {
  //框架的预览方式
  const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${baseFileId}`,false,'mid');  
  _this.$flexTabs.open(title,"ShowCase/Office/PDFViewerCase",{url:pdfUrl})
  //组件预览方式
  // const pdfUrl = config.baseUrl + `mid/esign/download/${baseFileId}`;
  // _this.$flexTabs.open(title, "Mid/ESign/PreviewPdf", { pdfUrl: pdfUrl })
}

const dataReady = (voList) => {
  _this.voList = voList;
  let signStatusDic = _this.voList.getColumnDict("signStatus");

  //#region 字段格式化
  //签约方式
  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    return text === 'Y' ? '线上' : '线下';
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
    return record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount ? '是' : '否';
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

// 选择撤销的文件
const getSelectedDocument = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length === 0) {
    Message.error('请至少选择一条数据！');
    return null;
  }
  return rows[0].contractDocumentId;
}

const tableRefresh = () => {
  _this.voList.refresh();
};

const onTabChange = (key) => {
  state.activeTabKey = key
}
const render = () => {
  console.log('props.diyCancelApplyId', props.diyCancelApplyId);
  return (
    <DataTable
      dataFormId="esign-DiyCancelSelectDocumentList"
      formReady={formReady}
      contextPath="mid"
      dataReady={dataReady}
      selectionType='multiple'
      params = {{diyCancelApplyId: props.diyCancelApplyId}}
    />
  )
}

defineExpose({
  getSelectedDocument
  })
</script>

<style lang="less">

@import url(../../../../src/style/esign.less);

</style>