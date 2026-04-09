<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import ConfTaskResourceInfo from './ConfTaskResourceInfo'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  id: props.param.id,
  taskCode: props.param.taskCode
});

const taskformReady = (voinfo) => {
  _this.voinfo = voinfo;
  // 根据所选类型 设置选择框
  _this.voinfo.setItemOnChange('assignType', value => assignTypeChangeEvent(value));
  const type = _this.voinfo.getData().assignType;
  if (type === "USER") {
    _this.voinfo.setItemSuffix('assignNo', () => {
      return <DataTablePicker dataFormId="workflow-UserOrgList" pageSize={10} title="人员选择" selectionType='multiple'
                              majorKey='id' onOk={(e, rows) => {
        let assNo = "";
        rows && rows.forEach(element => {
          assNo = assNo + element.id + ',';
        });
        if (assNo.length > 0) {
          assNo = assNo.substr(0, assNo.length - 1);
        }
        _this.voinfo.setData({
          assignNo: assNo
        });
      }}/>;
    });
  } else if (type === "ROLE") {
    _this.voinfo.setItemSuffix('assignNo', () => {
      return <DataTablePicker dataFormId="workflow-WorkflowRoleList" pageSize={10} title="角色选择" selectionType='multiple'
                              majorKey='roleId' onOk={(e, rows) => {
        let assNo = "";
        rows && rows.forEach(element => {
          assNo = assNo + element.roleId + ',';
        });
        if (assNo.length > 0) {
          assNo = assNo.substr(0, assNo.length - 1);
        }
        _this.voinfo.setData({
          assignNo: assNo
        });
      }}/>;
    });
  }
}
const taskdataReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const formReady = (dataTable) => {
  _this.volist = dataTable;
  _this.volist.addButton([{
    name: langData.base.appframe.common.add,
    onClick: addTaskResource,
    icon: 'Icon-Btn-Add-2',
    type: 'primary'
  }, {
    name: langData.base.app.customer.details,
    onClick: taskDetailsResource,
    selectBind: true,
    type: 'primary'
  }, {
    name: langData.base.appframe.common.delete,
    onClick: deleteTaskResource,
    selectBind: true,
    type: 'primary'
  }]);
}
const dataReady = (dlist) => {
  _this.volist = dlist;
}
const assignTypeChangeEvent = (value) => {
  if (value === "USER") {
    _this.voinfo.setItemSuffix('assignNo', () => {
      return <DataTablePicker dataFormId="workflow-UserOrgList" pageSize={10} title="人员选择" selectionType='multiple'
                              majorKey='id' onOk={(e, rows) => {
        let assNo = "";
        rows && rows.forEach(element => {
          assNo = assNo + element.id + ',';
        });
        if (assNo.length > 0) {
          assNo = assNo.substr(0, assNo.length - 1);
        }
        _this.voinfo.setData({
          assignNo: assNo
        });
      }}/>;
    });
  } else if (value === "ROLE") {
    _this.voinfo.setItemSuffix('assignNo', () => {
      return <DataTablePicker dataFormId="workflow-WorkflowRoleList" pageSize={10} title="角色选择" selectionType='multiple'
                              majorKey='roleId' onOk={(e, rows) => {
        let assNo = "";
        rows && rows.forEach(element => {
          assNo = assNo + element.roleId + ',';
        });
        if (assNo.length > 0) {
          assNo = assNo.substr(0, assNo.length - 1);
        }
        _this.voinfo.setData({
          assignNo: assNo
        });
      }}/>;
    });
  }
}
const saveInfo = () => {
  return _this.voinfo.saveData().then(value => {
        if (value != null) {
          state.id = value.id;
          state.taskCode = value.taskCode;
        }
      } // props.tableRefresh && props.tableRefresh();
  ).catch(error => {
    _this.$Message.error(error);
  });
}
const addTaskResource = () => {
  const data = _this.voinfo.getData();
  if (data == null || data.id === undefined || data.id == null) {
    _this.$Message.error("请先保存配置基本信息！");
    return;
  }
  _this.$openModal(<ConfTaskResourceInfo taskCode={data.taskCode}/>, {
    defaultButton: true,
    title: "任务资源信息",
    onOk: (modal, component, btn) => {
      component.saveResource((err, values) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          _this.$Message.error(err);
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}
const taskDetailsResource = () => {
  const data = _this.voinfo.getData();
  const row = _this.volist.getSelectedRow();
  _this.$openModal(<ConfTaskResourceInfo/>, {
    taskCode: data.taskCode,
    resourceId: row.resourceId,
    defaultButton: true,
    title: "任务资源信息",
    onOk: (modal, component, btn) => {
      component.saveResource((err, values) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          _this.$Message.error(err);
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}
const deleteTaskResource = () => {
  const row = _this.volist.getSelectedRow();
  _this.volist.deleteRow(row);
}

const render = () => {
  return <div>
    <div>
      <Button type={"success"} icon={"Icon-Btn-Save-3"} onClick={saveInfo} style={{
        marginLeft: '10px'
      }}>保存</Button>
    </div>
    <div>
      <Fieldset legend="任务配置信息">
        <DetailInfo
            dataFormId="configuration-ConfTaskInfo"
            params={{id: state.id}}
            formReady={taskformReady}
            dataReady={taskdataReady}
            contextPath={"workflow"}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="任务资源">
        <DataTable
            dataFormId="configuration-ConfTaskResourceList"
            formReady={formReady}
            dataReady={dataReady}
            contextPath={"workflow"}
            params={{taskCode: state.taskCode === undefined ? "0" : state.taskCode}}
        />
      </Fieldset>
    </div>
  </div>;
}

</script>
<style lang='less'>

</style>
