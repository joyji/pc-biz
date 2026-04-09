<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Message } from "@amix/components/src/index";
import TaskCancelInfo from "./TaskCancelInfo";
import TaskScrapInfo from './TaskScrapInfo';
import ManualSendInfo from './ManualSendInfo';

const _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({
  textVal: "",
  searchVal: "",
});

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "手工发送",
      selectBind: true,
      type: "primary",
      permissionCode: 'B210',
      onClick: handleManualSend,
    },
    {
      name: "新建任务",
      type: "primary",
      permissionCode: 'B211',
      onClick: handleCreateTask,
    },
    {
      name: "取消任务",
      selectBind: true,
      permissionCode: 'B212',
      onClick: handleCalcelTask,
    },
    {
      name: "作废任务",
      selectBind: true,
      permissionCode: 'B213',
      onClick: handleScrap,
    },
    {
      name: "批量下载",
      permissionCode: 'B214',
      selectBind: true,
      onClick: handleDownloadBatch,
    },
    {
      name: "导出Excel",
      permissionCode: 'B215',
      onClick: handleExportExcel,
    },
  ]);
  
  _this.voList.setColFixed(['sendCode', 'repaymentCustName', 'contractNo'], "left");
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

  const modal = _this.$openModal(<ManualSendInfo basicInfoIdList={basicInfoIdList} reSend={false} />, {
    title: "手工发送",
    width: "88%",
    defaultButton: true,
    onOk: (modal, component, button) => {
      component.sendMsg((error) => {
        if (error) {
          Message.error(error.message);
          button.setLoading(false);
        } else {
          Message.success('操作成功');
          modal.close();
          _this.voList.refresh();
        }
      });
    },
    onCancel: (a, b) => { },
  });
}

// 作废任务
const handleScrap = () => {
  const rows = _this.voList.getSelectedRows();
  const basicIdList = [];
  rows.forEach((item) => {
    basicIdList.push(item.id);
  });

  const modal = _this.$openModal(<TaskScrapInfo />, {
    title: "作废任务",
    width: "50%",
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.getReason((reason) => {
        scrapTask(basicIdList, reason, modal);
      });
    },
    onCancel: (a, b) => { },
  });
}
// 作废任务
const scrapTask = (basicIdList, reason, modal) => {
  _this.$rest.post('/letters/taskScrap', {
    basicIdList: basicIdList,
    reason
  }, null, 'after').then(res => {
    if (res) {
      Message.success('操作成功');
      modal.close();
      _this.voList.refresh();
    }
  }).catch(error => {
    console.log(error);
  })
}

let cancelModal = null;
// 取消任务
const handleCalcelTask = () => {
  const row = _this.voList.getSelectedRow();
  cancelModal = _this.$openModal(<TaskCancelInfo param={row} closeCancelModal={handleCloseCancelModal} />, {
    title: "取消发送",
    width: "88%",
    defaultButton: false,
  });
};

// 关闭取消窗口
const handleCloseCancelModal = (refreshData) => {
  if (refreshData) {
    _this.voList.refresh();
  }
  cancelModal && cancelModal.close();
};

// 导出excel
const handleExportExcel = () => {
  _this.voList.exportExcel(true, "电子发送函件-待发送.xlsx");
};

// 下载
const handleDownload = (record) => {
  const ids = [record.id];
  _this.$rest.download("/letters/downloadByBasicId", "get", {
    basicIds: ids.join(","),
  }, undefined, 'default', 'after');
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

// 新建任务
const handleCreateTask = () => {
  _this.voList
    .invoke("apply", {})
    .then((value) => {
      _this.$flexTabs.open(
        "非标任务流程发起",
        "After/NoticeManagemen/Letter/LettersNonStandardTaskProcessor",
        {
          record: value,
          preId: _this.$param().__id,
        }
      );
    })
    .catch((e) => {
      console.log("非标任务流程发起发生错误", e);
      Message.error("非标任务流程发起发生错误");
    });
};

// 刷新数据
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="letters-TaskTodoList"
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
