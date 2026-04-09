<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'
import { useFmtOnlineSigning, fmtSignProgress, useFmtSignAsStatus, useFmtSignerName, useFmtSignerPhone, useFmtSignStatus } from '@/hooks/useEsignHook'
import dayjs from "dayjs"; //引入日期格式插件
import RecordList from '../RecordList';


let _this  = getCurrentInstance().proxy;
const props = defineProps({})

const state = reactive({})

onMounted(() => {
})

const handleShowRecord = (record) => {
  _this.$openModal(<RecordList />, {
    contractDocumentId: record.contractDocumentId,
    title: '操作记录',
    width: '50%',
    defaultButton: false
  })
}

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '刷新签约状态',
    onClick: handlerRefresh
  }, {
    name: '下载',
    onClick: handlerDownload
  }]
  )
};

const handlerRefresh= () => {
  const selectedRows = _this.voList.getSelectedRows();
  Modal.confirm({
    title: '提示',
    content: '确定刷新签约状态吗?',
    onOk: () => {
      _this.$rest.get('/esign/refreshSignStatus/' + selectedRows[0].contractDocumentId, {},undefined,"mid")
        .then(res => {
          if (res) {
              Message.success('刷新成功');
          } else {
              Message.success('刷新失败');
          }
        })
        .catch(error => {
            // 处理异常
            Message.error(error.message);
        })
    }
  })
}


const handlerDownload= () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length > 1) {
    Message.error('多文件下载待基础服务完善都对接');
    return;
  }
  rest.download('/esign/download/' + selectedRows[0].lastBaseFileId, 'get', {});
}


const dataReady = (voList) => {
  _this.voList = voList;
  let signStatusDic = _this.voList.getColumnDict("signStatus");

  _this.voList.setColumnTemplate('onlineSigning', (text, record, i) => {
    return text === 'Y' ? '线上' : '线下';
  });
  //签约状态
  _this.voList.setColumnTemplate('signStatus', (text, record, i) => {
    let signStatusName = signStatusDic.filter(it => it.code == record.signStatus)[0].name;//取签约状态中文名字
    let vhtml = useFmtSignStatus(record.signStatus, record.onlineSigning, signStatusName);
    return h("div", { class: "signStatus", innerHTML: vhtml });
  })
  // 是否发起撤销
  _this.voList.setColumnTemplate('isCancel', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  // 客商是否签毕
  _this.voList.setColumnTemplate('thirdComplete', (text, record, i) => {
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
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => handleShowRecord(record)}>操作记录</a>
    </div>;
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (<DataTable
    dataFormId="esign-ESignProgressDiyList"
    pageSize = {15}
    contextPath="mid"
    formReady={formReady}
    dataReady={dataReady}
  />)
}
</script>


<style lang="less">
@import url(../../../../src/style/esign.less);
</style>