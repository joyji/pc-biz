<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Message, Upload, Tooltip, Icon} from "@amix/components";
import env from "@/../app/Prod/env";
import EquipPriceAdjust from "./EquipPriceAdjust.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);
const state = reactive({});

onMounted(() => {
});

const formReady = async (voList) => {
  _this.voList = voList;

  _this.voList.addButton([
    {
      name: "新增",
      type: "primary",
      permissionCode: "B417",
      onClick: add,
    },
    {
      name: "修改",
      type: "primary",
      permissionCode: "B419",
      onClick: edit,
    },
    {
      name: "删除",
      type: "primary",
      permissionCode: "B418",
      onClick: del,
    },
    {
      name: "设备入库",
      type: "primary",
      title:"10万以上设备必须入库后才可发起项目。入库审批通过后，设备状态将更新为已生效",
      permissionCode: "B420",
      onClick: equipAdd,
    },
    {
      name: "注册证维护",
      type: "primary",
      permissionCode: "B421",
      onClick: regMaintenance,
    }]);
  _this.voList.addTemplate([
    <Upload
        permissionCode="B422"
        name='批量导入'
        action={'/equip/uploadEquipList'}
        onChange={Callback}
    />
  ])
  _this.voList.addButton([{
    name: "下载模板",
    type: "secondary",
    permissionCode: "B423",
    onClick: templateDownload,
  },
    {
      name: "价格维护",
      type: "secondary",
      permissionCode: "B424",
      onClick: priceMaintenance,
    }]);
  _this.voList.addTemplate([
    <Upload
        name='导入修改'
        permissionCode="B425"
        title="使用【导出】的清单作为模版，仅可修改设备简称、价格下限、价格上限、是否须获取经销商授权书"
        action={'/equip/updateEquipList'}
        onChange={Callback}
    />
  ])
  _this.voList.addButton([
    {
      name: "导出",
      type: "secondary",
      permissionCode: "B426",
      onClick: exportData,
    },
    {
      name: "操作记录",
      type: "secondary",
      permissionCode: "B427",
      onClick: optRecord
    },
  ]);

  _this.voList.setColumnTemplate("equipCode", (text, record, i) => {
    return (
        <a
            onClick={() =>
                _this.$flexTabs.open("设备详情", "Prod/Library/Equip/EquipInfo", {
                  equipId: record?.equipId,
                  operationType: 'detail',
                  readOnly: true,
                })
            }
        >
          {text}
        </a>
    );
  });
  _this.voList.setColFixed(['equipCode','equipName'],'left');//固定列与setColumns 联合使用时，需要前置
 _this.voList.setColumns(_this.voList.getColumns().map(item => {
    if (item.key === "classifyLevelTwo") {
      return {
        ...item,width:'200px', title: <div><span>{item.title}</span>
          <Tooltip title={'与授信、合同中租赁物类型对应'}>
            <Icon type='gy-question' style={{marginTop: '8px', marginLeft: '10px', color: '#C5C5C5'}}/>
          </Tooltip></div>
      }
    }
    return item
  })) 
 
 
};

const Callback = (status, ret) => {
  if (status === 'done') {
    if (ret.response.length > 0) {
      _this.$Message.error(ret.response);
    } else {
      _this.$Message.success('导入成功')
    }
    _this.voList.refresh()
  }
  if (status === 'error') {
    _this.$Message.error(ret.response.message);
  }
}

const dataReady = (voList) => {
  _this.voList = voList;
  const data = _this.voList.getData();
  data.forEach(item => {
    if (item.equipStatus === 'Effective' && item.classifyLevelOne === '100000' && (item.medEquipType === 'TwoCategory' || item.medEquipType === 'ThreeCategory') &&
        (item.subDate >= 0 && item.subDate <= 30) && (item.medDeviceRegStartDate && item.medDeviceRegEndDate)) {
      _this.voList.setRowStyle(item.equipId, {background: '#FFF7E8'})
    }
  });

};

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const add = () => {
  _this.$rest.get(`/equip/addEquipInfo`,{ addTab: '' }).then(data => {
    tableRefresh();
    _this.$flexTabs.open("新增设备", "Prod/Library/Equip/EquipTab", {
      tabType: "editable-card",
      equipList: [{equipId: data.equipId,equipRecordId: data.equipRecordId, operationType: "Add",}],
      refreshTable:()=>_this.voList.refresh()
    });
  });
};
const edit = () => {
  // 1、设备状态=未生效&审批状态=待提交／否决／作废的设备，进入 修改设备 界面
  // 2、设备状态=（已生效／已失效）&审批状态=审批通过的设备，进入 设备变更 界面
  // 且 设备状态更新为（已生效／已失效）&审批流程=变更流程&审批状态=待提交
  // 3、设备状态=（已生效／已失效）&审批状态=退回的设备，重新编辑后提交流程

  // 发起流程变更后要改状态

  // 设备状态=未生效
  // 1	即将失效的
  // 2	已生效
  // 3	未生效
  // 4	已失效

  // 审批状态
  // approvalStatus ， fowk_dict中的code值是WorkflowStatus
  // presubmit	待提交
  // abolished	流程作废
  // approving	审批中
  // retrieve	撤回
  // backorigin	驳回
  // backtrack	退回修改
  // reject	流程否决
  // takeAdvice	征求他人意见
  // finished	批准

  const selected = _this.voList.getSelectedRows();
  if (selected.length > 1) {
    Message.warn("只能选择一项数据");
    return;
  }
  if (selected.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  const equipStatus = selected[0].equipStatus
  console.log(equipStatus)
  const approvalStatus = selected[0].approvalStatus;
  const flowName=selected[0].flowName

  // (已生效||已失效||未生效）&& 审批完成
  if (((equipStatus === 'Effective'||equipStatus==='LoseEffective'||equipStatus==='Ineffective')&& approvalStatus === 'finished')||
      ((equipStatus==='Effective'||equipStatus==='LoseEffective'||equipStatus==='Ineffective')&&flowName==='Change'&&(approvalStatus==='reject'||approvalStatus==='abolished'))||(equipStatus === 'Effective'&&(flowName===''||flowName==null))){
        _this.$openLoading();
    _this.voList.invoke("apply", {
      ...selected[0]
    }).then((res) => {
      _this.$closeLoading();
      _this.$flexTabs.open("设备变更", "Prod/Library/Equip/Processor/EquipChangeProcessor", {
        record: {
          taskId: res.taskId,
          procInstId: res.procInstId,
          procId: res.procId,
          taskDefKey: res.taskDefKey,
          equipId: res.equipId,
          recordId:res.recordId
        },
        preId: props.param.__id
      });
    }).catch(err=>{
      console.log(err);
      _this.$closeLoading();
    });
  }else if ((flowName==='Storage'||flowName==='Change')&&(approvalStatus==='presubmit'||approvalStatus==='approving'||approvalStatus==='backtrack')){
    _this.$Message.error("设备入库或变更审批中，不可发起修改")
    return;
  } else{
    _this.voList.invoke("isExistedFlow", {
      equipId: selected[0].equipId, equipName: selected[0].equipName
    }).then((res) => {
      if (res.length === 0) {
        _this.$flexTabs.open("修改设备", "Prod/Library/Equip/EquipTab", {
          equipList: [{equipId: selected[0].equipId, operationType: "Modify"}],
          modifyFlag: '1',
          refreshTable:()=>_this.voList.refresh()
        });
      } else {
        Message.warn(res);
      }
    });
  }
};

const regMaintenance = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn("请至少选择一条数据");
    return;
  }
  if (selected.length > 1) {
    Message.warn("只能选择一项数据");
    return;
  }
  if (selected[0].flowName==='Change' && (selected[0].approvalStatus==='presubmit' || selected[0].approvalStatus==='approving' || selected[0].approvalStatus==='returned')){
    _this.$Message.error("只能维护不在设备变更流程中的设备的注册证信息")
    return;
  }
  _this.$flexTabs.open("注册证维护", "Prod/Library/Equip/EquipTab", {
    equipList: [{equipId: selected[0].equipId, operationType: "Register"}],
    operationType: "Register",
    modifyFlag: '1',
    refreshTable:()=>_this.voList.refresh()
  });
};


const priceMaintenance = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn("请至少选择一条数据");
    return;
  }
  if (selected.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  if (selected[0].equipStatus !== 'Effective' || (selected[0].flowName==='Change' && (selected[0].approvalStatus==='presubmit' || selected[0].approvalStatus==='approving' || selected[0].approvalStatus==='returned'))) {
    Message.warn("只能维护已生效且不在设备变更流程中的设备的价格");
    return;
  }
  _this.$openModal(<EquipPriceAdjust equipId={selected[0].equipId}/>, {
    title: "设备价格维护",
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveData((err, values) => {
        if (err) {
          return;
        }
        tableRefresh();
        modal.close();
      });
    },
  });
};

const   del = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  const judges = selected.filter(item => item.equipStatus !== 'Ineffective' || item.flowName);
  if (judges.length > 0) {
    _this.$Message.error('只可删除待提交的未生效数据');
  } else {
    _this.$Modal.confirm({
      title: '确认删除',
      content: '请确认是否删除该记录?',
      onOk: () => {
        _this.voList.deleteRows(selected).then(() => {
          tableRefresh();
        });
      },
      onCancel: () => {
      }
    })
  }
};


const equipAdd = () => {
  // const selected = _this.voList.getSelectedRows();
  // const equipIds = selected.map((x) => x.equipId);
  // const filter = selected.filter(item => !(item.equipStatus === 'Ineffective' && (item.approvalStatus === 'presubmit' || item.approvalStatus === 'reject' || item.approvalStatus === 'abolished')));
  // if (filter.length > 0) {
  //   _this.$Message.error('只可操作未生效且不在设备入库流程审批中的数据');
  //   return;
  // }
  _this.voList.invoke("startProgress").then((value) => {
    _this.$flexTabs.open("设备入库申请", "Prod/Library/Equip/Progress/EquipStorageProcessor", {
      ...value,
      preId: props.param.preId
    });
  }).catch((err) => {
    _this.$Message.error(err.message);
  });
};

const batchImport = () => {
  Message.warn("TODO");
};
const templateDownload = () => {
  _this.$rest.download('/equip/downloadTemplate')
};

const importEdit = () => {
  Message.warn("TODO");
};
const exportData = () => {
  // const selected = _this.voList.getSelectedRows();
  // if(selected.length > 0) {
  //   _this.voList.exportExcel(true, "设备清单.xlsx",{dataList:selected});
  // }else {
  //   _this.voList.exportExcel(true, "设备清单.xlsx");
  // }
  _this.voList.exportExcel(true, "设备清单.xlsx");
};
const optRecord = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  _this.$flexTabs.open("设备操作记录", "Prod/Library/Equip/EquipOpsHis", {
    equipId: selected[0].equipId,
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
}


const render = () => {
  return (
      <DataTable
          dataFormId="equip-List"
          formReady={formReady}
          dataReady={dataReady}
          majorKey="equipId"
          // selectionType="multiple"
          pageSize={20}
          autoScroll={true}
          contextPath={'Prod'}
      />
  );
};
</script>

<style lang="less"></style>
