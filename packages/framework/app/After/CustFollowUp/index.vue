<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CustFollowUpAddList from "./CustFollowUpAddList";
import { openCustDetailPage } from '@/hooks/useAfterApiHook'
import { cache } from "@amix/tools";

const props = defineProps(["param"]);
const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: '新增客户回访',
      type: "primary",
      permissionCode: 'B190',
      icon: "Icon-Btn-Add-2",
      onClick: addCustFollowUp,
    }
  ]);

  _this.volist.setColumnTemplate("procId", (text, record, i) => {
    return (
      <div>
        <a onClick={() => viewProc(record)}>{text}</a>
      </div>
    )
  })

  _this.volist.setColumnTemplate("custName", (text, record, i) => {
    return (
      <div>
        <a onClick={() => handleCustDetail(record)}>{text}</a>
      </div>
    )
  })
};

const addCustFollowUp = () => {
  _this.$openLoading();
  // 判断 是否为项目经理新增，如果不是就弹窗，如果是就直接打开流程页面
  _this.$rest.get(`/custfollowup/getPMRoleAndStartProcess`, {}, null, 'after').then((data) => {
    _this.$closeLoading();
    if (!data.data) {
      _this.$openModal(<CustFollowUpAddList />, {
        defaultButton: true,
        title: "新增客户回访",
        refresh: tableRefresh,
        onOk: (modal, component, btn) => {
          const pmName = component.getPmName();
          if (pmName) {
            component.save().then((data) => {
              tableRefresh();
              modal.close();
              _this.$Message.success('已成功新增客户回访任务至' + pmName)
            }).catch((e) => {
              console.log(e);
              _this.$Message.error(e.message);
              btn.setLoading(false);
            });
          }
        },
        onCancel: (a, b) => { },
      });
    } else {
      tableRefresh();
      startProcessor(data.data);
    }
  }).catch((res) => {
    _this.$closeLoading();
    _this.$Message.error(res.message)
  });
}

// 发起流程
const startProcessor = (procRecord) => {
  _this.$flexTabs.open('客户回访', 'After/CustFollowUp/CustFollowUpProcessor', {
    record: procRecord,
    preId: props.param.__id
  });
}

const viewProc = (record) => {
  // 如果是待提交状态 则可编辑 否则只读
  if ((record.status === 'presubmit') && _this.$cache.getUser().id === record.pmId) {
    _this.$flexTabs.open('客户回访', 'After/CustFollowUp/CustFollowUpProcessor', {
      record: { taskId: record.taskId, taskName: record.taskName },
      preId: _this.$param().__id
    });
  } else {
    _this.$flexTabs.open("客户回访", "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        procId: record.taskId,
        objectKey: "CustFollowUpProcess",
        objectNo: record.taskId,
      },
      contextPath: 'After',
      preId: _this.$param().__id,
    })
  }
}


// 查看客户详情
const handleCustDetail = (record) => {
  openCustDetailPage(_this, record.custId, true);
}

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="custfollowup-CustFollowUpList"
        formReady={formReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
      />
    </div>
  );
};
</script>
