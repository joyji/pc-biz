<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import { Message } from "@amix/components/src/index";

import dayjs from "dayjs"; // 引入日期格式插件
import TaskScrapInfo from './TaskScrapInfo';

const _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "恢复任务",
      selectBind: true,
      permissionCode: 'B220',
      type: "primary",
      onClick: handleRecover,
    },
    {
      name: "作废任务",
      selectBind: true,
      permissionCode: 'B221',
      onClick: handleScrap,
    },
    {
      name: "批量下载",
      selectBind: true,
      permissionCode: 'B222',
      onClick: handleDownloadBatch,
    },
    {
      name: "导出Excel",
      permissionCode: 'B223',
      onClick: handleExportExcel,
    },
  ]);
  
  _this.voList.setColFixed(['sendCode', 'repaymentCustName', 'contractNo'], "left");
};

// 恢复任务
const handleRecover = () => {
  const rows = _this.voList.getSelectedRows();
  const basicIdList = [];
  let msg = '';
  rows.forEach((item) => {
    basicIdList.push(item.id);
    if (dayjs(item.scheduleSendTime) <= new Date(dayjs(new Date()).format("YYYY-MM-DD") + ' 08:00:00')) {
      msg = <>{msg}该任务{item.sendCode}的计划发送时间为{dayjs(item.scheduleSendTime).format("YYYY-MM-DD HH:mm:ss")}早于当前系统时间。恢复任务后，仅支持手工重发。<br /></>
    }
  });
  if (msg) {
    _this.$Modal.confirm({
      title: '操作提示',
      content: msg,
      onOk: () => {
        recoverTask(basicIdList);
      }
    });
  } else {
    recoverTask(basicIdList);
  }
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

// 恢复任务
const recoverTask = (basicIdList) => {
  _this.$rest.post('/letters/taskRecover', {
    basicIdList
  }, null, 'after').then(res => {
    if (res) {
      Message.success('操作成功');
      _this.voList.refresh();
    }
  }).catch(error => {
    console.log(error);
  })
}

// 作废任务
const scrapTask = (basicIdList, reason, modal) => {
  _this.$rest.post('/letters/taskScrap', {
    basicIdList,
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

// 导出excel
const handleExportExcel = () => {
  _this.voList.exportExcel(true, "电子发送函件-已取消.xlsx");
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

const dataReady = async (voList) => {

  _this.voList.setColumnTemplate('reason', (text, record, i) => {
    return (
      <AutoTooltip title={text}>
        <div style={{ width: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </AutoTooltip>
    );
  });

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
      dataFormId="letters-TaskCancelledList"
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
