<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import LeaveCaseInfo from "./LeaveCaseInfo";
import StopCollInfo from "./StopCollInfo";
import AssistCollInfo from "./AssistCollInfo";
import ManualMaintAlloInfo from "./ManualMaintAlloInfo";
import { getPermissions } from "@/lib/permissions";
import * as dataForm from "@amix/components/utils/dataform";
import * as assistTool from "@amix/components/src/datatable/assistTool";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const isSubmit = ref(false)

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      selectBind: true,
      name: "新增催收记录",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      permissionCode: "B165",
      onClick: addRecord,
    },
    // {
    //   selectBind: true,
    //   name: "人工维护分配",
    //   type: "primary",
    //   permissionCode: "B166",
    //   onClick: manualMaintAllo,
    // },
    {
      name: "发起人工维护分配流程",
      type: "primary",
      permissionCode: "B166",
      onClick: manualMaintAlloV2,
    },
    {
      selectBind: true,
      name: "停催",
      type: "primary",
      permissionCode: "B167",
      onClick: stopColl,
    }, {
      selectBind: true,
      name: "启催",
      type: "primary",
      permissionCode: "B168",
      onClick: startColl,
    },
    // {
    //   selectBind: true,
    //   name: "留案",
    //   type: "primary",
    //   permissionCode: "B169",
    //   onClick: leaveCase,
    // }, {
    //   selectBind: true,
    //   name: "撤案",
    //   type: "primary",
    //   permissionCode: "B170",
    //   onClick: withdrawCase,
    // },
    {
      // selectBind: true,
      name: "留案/撤案",
      type: "primary",
      permissionCode: "B169",
      onClick: LeaveQuashCase,
    }, {
      selectBind: true,
      name: "协催",
      type: "primary",
      permissionCode: "B171",
      onClick: assistColl,
    }, {
      name: '导出',
      permissionCode: 'B537',
      icon: 'Icon-Btn-Download-4',
      onClick: exportExcel,
    },
    {
      name: '电催报表导出',
      permissionCode: 'B543',
      icon: 'Icon-Btn-Download-4',
      onClick: exportDayExcel,
    },


    /*, {
       启动流程进入催收页面
      selectBind: true,
      name: "开启（测试专用）",
      type: "primary",
      onClick: startCollProcess,
    } */
    //, {
    //   name: "催收规则跑批（测试专用）",
    //   type: "primary",
    //   onClick: batchRunRule,
    // }, {
    //   name: "案件升级跑批（测试专用）",
    //   type: "primary",
    //   onClick: batchRunUp,
    // }, {
    //   name: "AI外呼首次跑批（测试专用）",
    //   type: "primary",
    //   onClick: firstAIIntellOutbound,
    // }, {
    //   name: "AI外呼补偿跑批（测试专用）",
    //   type: "primary",
    //   onClick: secondAIIntellOutbound,
    // }
  ]);

  if (getPermissions('L26')) {
    volist.setColumnTemplate('stopCollFlag', (text, record, i) => {
      return (<a onClick={() => viewStopHist(record, "stopColl")}>{text}</a>)
    })
  }

  if (getPermissions('L27')) {
    volist.setColumnTemplate('leaveCaseFlag', (text, record, i) => {
      return (<a onClick={() => viewStopHist(record, "leaveCase")}>{text}</a>)
    })
  }

  if (getPermissions('L24')) {
    _this.volist.setColumnTemplate("payerName", (text, record, i) => {
      return (
        <div>
          <a onClick={() => openPayerInfo(record)}>{text}</a>
        </div>
      )
    })
  }

  // 超链接仅可见 合同项目经理，合同产品渠道经理，合同项目经理-区域负责人=当前用户,系统管理员见表格...
  _this.volist.setColumnTemplate("contractNo", (text, record, i) => {
    // 根据标识判断-是否能点链接
    if (getPermissions('L23')) {
      // && record.contractNoIsClick
      return (
        <div>
          <a onClick={() => goToContract(record)}>{text}</a>
        </div>
      )
    }
    //  else {
    //   return (
    //       <div>
    //         <span>{text}</span>
    //       </div>
    //   )
    // }
  })
  if (getPermissions('L29')) {
    _this.volist.setColumnTemplate("collCount", (text, record, i) => {
      return (
        <div>
          <a onClick={() => viewAllRecord(record)}>{text}</a>
        </div>
      )
    })
  }
  // // 最近一次跟进时间
  // if (getPermissions('L25')) {
  //   _this.volist.setColumnTemplate("lastFollowTime", (text, record, i) => {
  //     return (
  //       <div>
  //         <a onClick={() => viewFollowProcess(record)}>{text}</a>
  //       </div>
  //     )
  //   })
  // }
  _this.volist.setColFixed(['contractNo','payerName'], "left");

};
const dataReady = () => {
  const data = _this.volist.getData();
  data.forEach(item => {
    if (item.highlightStatus === 1){
      _this.volist.setRowClass(item.__key ,'ro-datatable-highlight1')
    }
    if (item.highLightSwitch === 'Y'){
      _this.volist.setRowClass(item.__key ,'ro-datatable-change')  
    }
  });
  // 历史催收跟进次数
  _this.volist.setColumnWidth(['collCount'], '110px');
  // 是否停催 是否留案
  _this.volist.setColumnWidth(['stopCollFlag', 'leaveCaseFlag'], '70px');
}


const addRecord = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  _this.$rest.get(`/collection/case/getCollProc/${selectedRow.id}/${selectedRow.contractApplyId}`, {}, null, 'after')
    .then((data) => {
      if (!data) {
        _this.$Message.error("获取催收流程出错！");
        return;
      }
      if (data.latestTasks && data.latestTasks.length > 0) {
        const task = data.latestTasks[0];
        const procInstId = data.procInstId;
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`${task.taskName}`, 'After/Collection/CaseCollection/CaseCollProcessor', {
          record: {
            taskId: task.taskId,
            procInstId,
            objectId: data.objectId,
            followHandId: selectedRow.followHandId,
            custId: selectedRow.payer,
            stopCollLag: selectedRow.stopCollLag,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
        // return;

      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
}

const viewStopHist = (record, oprateType) => {
  _this.$flexTabs.open(`${"历史操作记录"}`, 'After/Collection/CaseCollection/CaseCollStatusRecordList', {
    rentPlanId: record.rentPlanId,
    oprateType,
  })
}

const exportExcel = () => {
  _this.volist.exportExcel(true, "案件催收" + '.xlsx');
}


const exportDayExcel = () => {
  _this.$openLoading()
  _this.$rest.post(`/collection/combine/case/exportCollExcel`, {}, null, 'after')
      .then((res) => {
        _this.$closeLoading()
        _this.$Message.info('系统已收到导出请求，请稍后前往右上角“导出中心”下载导出的文件。');
      }).catch((e) => {
        _this.$closeLoading()
        _this.$Message.error(e?.message)
  })
}


const leaveCase = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  if (selectedRow.leaveCaseFlag === 'Y') {
    _this.$Message.error("当前业务合同已是留案状态，无需[留案]");
    return;
  }
  _this.$openModal(<LeaveCaseInfo id={selectedRow.id} payer={selectedRow.payer} followHandId={selectedRow.followHandId} corpId={selectedRow.corpId} refresh={tableRefresh} />, {
    defaultButton: true,
    title: "留案",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save(modal)
        .then(() => {
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
};

const withdrawCase = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  if (selectedRow.leaveCaseFlag === '' || selectedRow.leaveCaseFlag === null) {
    _this.$Message.error("请选择是否留案 = 是 的数据进行操作");
    return;
  }
  if (selectedRow.leaveCaseFlag !== '' && selectedRow.leaveCaseFlag !== null && selectedRow.leaveCaseFlag !== 'Y') {
    _this.$Message.error("当前业务合同已是撤案状态，无需[撤案]");
    return;
  }
  _this.$openLoading()
  _this.$rest.post(`/collection/case/withdrawCase/${selectedRow.payer}/${selectedRow.followHandId}`, {}, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("撤案成功");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}
const stopColl = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  if (selectedRow.stopCollFlag === 'Y') {
    _this.$Message.error("当前业务合同已是停止催收状态，无需[停催]");
    return;
  }
  _this.$openModal(<StopCollInfo id={selectedRow.id} payer={selectedRow.payer} followHandId={selectedRow.followHandId} refresh={tableRefresh} />, {
    defaultButton: true,
    title: "停催",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save(modal)
        .then(() => {
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
}
const startColl = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  if (selectedRow.stopCollFlag === '' || selectedRow.stopCollFlag === null) {
    _this.$Message.error("请选择是否停催 = 是 的数据进行操作");
    return;
  }
  if (selectedRow.stopCollFlag !== '' && selectedRow.stopCollFlag !== null && selectedRow.stopCollFlag !== 'Y') {
    _this.$Message.error("当前业务合同已是正在催收状态，无需[启催]");
    return;
  }
  _this.$openLoading()
  _this.$rest.post(`/collection/case/startColl/${selectedRow.payer}/${selectedRow.followHandId}`, {}, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("启催成功");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)

    })
}

const assistColl = () => {
  const selectedRow = _this.volist.getSelectedRow();
  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  _this.$openModal(<AssistCollInfo id={selectedRow.id} contractId={selectedRow.contractId} corpId={selectedRow.corpId} followHandId={selectedRow.followHandId} />, {
    defaultButton: true,
    title: "协催",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save(modal)
        .then(() => {
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
}

/*  开启 */
const startCollProcess = () => {
  const selectedRow = _this.volist.getSelectedRow();

  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }
  _this.$openLoading()
  _this.$rest.post("/collection/case/startCollProcess", { ...selectedRow }, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("保存成功");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}

const batchRunRule = () => {
  _this.$openLoading()
  _this.$rest.get("/test/collection/getRuleResult", {}, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("跑批成功！");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}


/* 案件催收-案件升级跑批 */
const batchRunUp = () => {
  _this.$openLoading()
  _this.$rest.get("/test/collection/getUpRuleResult", {}, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("跑批成功！");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}


const firstAIIntellOutbound = () => {
  _this.$openLoading()
  _this.$rest.get("/test/collection/firstAIIntellOutbound", {}, null, 'after')
    .then((res) => {
      if (res !== null) {
        _this.$Message.success("跑批成功！");
        tableRefresh();
        _this.$closeLoading()
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}

const secondAIIntellOutbound = () => {
  _this.$openLoading()
  _this.$rest.get("/test/collection/secondAIIntellOutbound", {}, null, 'after')
    .then((res) => {
      _this.$closeLoading()
      if (res !== null) {
        _this.$Message.success("跑批成功！");
        tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading()
      _this.$Message.error(res.message)
    })
}


const LeaveQuashCase = () => {
  _this.volist.invoke('startLeaveQuashCaseFlow', {}).then((data) => {
    if (!data) {
      _this.$Message.error("发起留案/撤案流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];

      const procInstId = data.procInstId;
      if (task.taskDefKey === 'LeaveQuashCaseFlow01') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`留案/撤案流程`, 'After/Collection/LeaveQuashCase/LeaveQuashCaseProcessor', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      } else {
        _this.$flexTabs.open(`留案/撤案流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      }
    }
  }).catch(e => {
    console.log('发起留案/撤案流程出错！', e);
    _this.$Modal.error({
      title: '发起留案/撤案流程出错！',
      content: e.message
    });
  })

}


const manualMaintAlloV2 = () => {
  _this.$openLoading()
  _this.volist.invoke('launch', {}).then((data) => {
    _this.$closeLoading()
    if (!data) {
      _this.$Message.error("发起人工维护流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];

      const procInstId = data.procInstId;
      if (task.taskDefKey === 'CaseCollManual01') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`案件催收-人工维护分配`, 'After/Collection/CaseManual/CaseManualProcessor', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      } else {
        _this.$flexTabs.open(`案件催收-人工维护分配`, 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      }
    }
  }).catch(e => {
    _this.$closeLoading()
    console.log('发起人工维护流程发生错误', e);
    _this.$Modal.error({
      title: '发起人工维护流程发生错误',
      content: e.message
    });
  })

}




const manualMaintAllo = () => {
  const selectedRow = _this.volist.getSelectedRow();

  // if (selectedRow.followHandId === 'legal_process') {
  //   _this.$Message.error("当前业务合同期项已逾期超过60天，建议发起诉讼流程。");
  //   return ;
  // }

  _this.$openModal(<ManualMaintAlloInfo id={selectedRow.id} contractId={selectedRow.contractId} payer={selectedRow.payer}
    collUserId={selectedRow.collUserId} rentPlanId={selectedRow.rentPlanId} followHandId={selectedRow.followHandId} />, {
    defaultButton: true,
    title: "人工维护分配",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
       isSubmit.value = true;
       _this.$openLoading('...', 2000);
      component
        .save()
        .then((data) => {
          _this.$closeLoading()
          tableRefresh();
          isSubmit.value = false;
          modal.close();
        })
        .catch((e) => {
          _this.$closeLoading()
          isSubmit.value = false;
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
}

const openPayerInfo = (record) => {
  _this.$flexTabs.open(`${record.payerName}`, 'After/Collection/RepaySubject/index', {
    payer: record.payer,
    payerName: record.payerName
  })
};

// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: '1',
    contractId: record.contractId,
    projNo: record.projNo,
  });
}

const viewAllRecord = (record) => {
  _this.$flexTabs.open(`${'历史催收跟进记录'}`, 'After/Collection/CaseCollection/CasePayerRecordList', {
    payer: record.payer,
    collBasicInfoId: record.id
  })
}

const viewFollowProcess = (record) => {
  //如果存在催收进度的tab，就先关闭。
  let __id=null;
  let allTabs=_this.$flexTabs.getTabs().filter(it=>it.name=='催收进度');
  if(allTabs && allTabs.length>0){
      __id=allTabs[0].__id;
  }
  __id &&  _this.$flexTabs.closeTab(__id);

  _this.$flexTabs.open(`${"催收进度"}`, 'After/Collection/CaseCollection/FollowProcess', {
    id: record.id
  })
}

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CaseCollectionList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
      />
    </div>
  );
};

</script>
