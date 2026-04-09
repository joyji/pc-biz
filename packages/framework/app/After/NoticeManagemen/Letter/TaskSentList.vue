<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


import ChangeHisList from './ChangeHisList';
import ChangeHisInfo from './ChangeHisInfo';
import { Message } from "@amix/components/src/index";
import ManualSendInfo from './ManualSendInfo';
import dayjs from 'dayjs'

const _this = getCurrentInstance().proxy;

const props = defineProps(['needRefresh']);

const state = reactive({
  textVal: "",
  searchVal: "",
  adSearchTerm: { 'actualSendTime': { value: [
    dayjs(new Date()).add(-1, 'month').format('YYYY-MM-DD') + ' 00:00:00', 
    dayjs(new Date()).format('YYYY-MM-DD') + ' 23:59:59'
  ], __opt: 'Range' } },
});

const formReady = async (voList) => {
  _this.voList = voList;

  voList.addButton([
    {
      name: "再次发送",
      selectBind: true,
      type: "primary",
      permissionCode: 'B216',
      onClick: handleManualSend,
    },
    {
      name: "发送结果变更",
      selectBind: true,
      permissionCode: 'B217',
      onClick: handleShowChangeHisInfo,
    },
    {
      name: "查看变更记录",
      permissionCode: 'B497',
      onClick: handleShowChangeHisList,
    },
    {
      name: "批量下载",
      selectBind: true,
      permissionCode: 'B218',
      onClick: handleDownloadBatch,
    },
    {
      name: "导出Excel",
      permissionCode: 'B219',
      onClick: handleExportExcel,
    },
  ]);
  
  _this.voList.setColFixed(['sendCode', 'repaymentCustName', 'contractNo'], "left");
};


// 手动发送
const handleManualSend = () => {
  const rows = _this.voList.getSelectedRows();
  let checkResult = true;
  const contractNo = rows[0].contractNo;
  const basicInfoIdList = [];
  rows.forEach((item) => {
    if (item.contractNo !== contractNo) {
      checkResult = false;
      return;
    }
    basicInfoIdList.push(item.id);
  });
  if (!checkResult) {
    Message.error('请选择同一合同项下的任务进行发送！');
    return;
  }


  _this.$openModal(<ManualSendInfo basicInfoIdList={basicInfoIdList} reSend={true} />, {
    title: "再次发送",
    width: "88%",
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.sendMsg((error) => {
        if (error) {
          Message.error(error.message);
        } else {
          Message.success('操作成功');
          tableRefresh();
          modal.close();
        }
      });
    },
    onCancel: (a, b) => { },
  });
}

// 发送结果变更
const handleShowChangeHisInfo = () => {
  const rows = _this.voList.getSelectedRows();
  let checkResult = true;
  rows.forEach(element => {
    if (element.sendResult !== '发送失败') {
      checkResult = false;
    }
  });
  if (!checkResult) {
    Message.error('请选择发送失败的数据进行修改！');
    return;
  }
  _this.$openModal(<ChangeHisInfo param={rows} />, {
    title: "变更函件电子发送任务发送结果",
    width: "50%",
    defaultButton: true,
    onOk(modal, component, button) {
      component.saveData((error) => {
        if (!error) {
          modal.close();
          tableRefresh();
        } else {
          button.setLoading(false);
        }
      });
    }
  });
}

// 查看变更记录
const handleShowChangeHisList = () => {
  _this.$openModal(<ChangeHisList />, {
    title: "查看变更记录",
    width: "88%",
    defaultButton: false,
  });
}

// 导出excel
const handleExportExcel = () => {
  _this.voList.exportExcel(true, "电子发送函件-已发送.xlsx");
};

// 批量下载
const handleDownloadBatch = () => {
  const rows = _this.voList.getSelectedRows();
  const ids = [];
  rows.forEach((element) => {
    ids.push(element.id);
  });
  _this.$rest.download("/letters/downloadByBasicId", "get", {
    basicIds: ids.join(","),
  }, undefined, 'default', 'after');
};

// 下载
const handleDownload = (record) => {
  const ids = [record.id];
  _this.$rest.download("/letters/downloadByBasicId", "get", {
    basicIds: ids.join(","),
  }, undefined, 'default', 'after');
};

const dataReady = async (voList) => {
  _this.voList.setColumnTemplate("operation", (text, record, i) => {
    return (
      <div>
        <a onClick={() => handleDownload(record)}> 下载 </a>
      </div>
    );
  });
};

// 刷新数据
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="letters-TaskSentList"
      adSearchTerm={state.adSearchTerm}
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
      selectionType="multiple"
    />
  );
};

defineExpose({
  tableRefresh
})
</script>
