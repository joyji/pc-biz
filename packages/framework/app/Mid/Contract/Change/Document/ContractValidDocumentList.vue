<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import config from '@/lib/config'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件

import { useAppStore } from '@/stores/app'
import { h } from 'vue';

const store = useAppStore()
const { _prefix } = inject('GLOBAL_CONFIG', {})

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  contractApplyId: String,
  taskDefKey: String
})

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
  voList.setColFixed(['fileName'],'left')
};

const styleObj = { display: 'block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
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
    return h("div", { class: "onlineSigning", id:record.contractDocumentId, innerHTML: vhtml });;
  });
  _this.voList.setColumnWidth(['fileName','lastFileName'],'200px');
  //原始文件
  _this.voList.setColumnTemplate('fileName', (text, record, i,e) => {
    let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (
        <AutoTooltip title={text}>
          <a style={style} onClick={() => { previewPDF(record.fileName, record.fileId) }}>{text}</a>
        </AutoTooltip>
    );
  });

  //最新文件
  _this.voList.setColumnTemplate('lastFileName', (text, record, i,e) => {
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

const previewPDF = (fileName, fileId) => {
  _this.$previewDocument({fileId:fileId,fileName:fileName});
}

const refreshValidDocument = () => {
  _this.voList.refresh();
};

const render = () => {
  return (
      <DataTable
          dataFormId="contractchange-ContractValidDocumentList"
          formReady={formReady}
          contextPath="mid"
          dataReady={dataReady}
          params={{
            contractId: props.contractId,
            contractApplyId: props.contractApplyId
          }}
      />
  )
}
defineExpose({
  refreshValidDocument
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