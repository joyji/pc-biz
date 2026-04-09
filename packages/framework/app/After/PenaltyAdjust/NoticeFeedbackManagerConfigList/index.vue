<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>

import ManagerConfigInfo from './ManagerConfigInfo'
import ManagerConfigSummary from './ManagerConfigSummary'

let _this  = getCurrentInstance().proxy;

const props = defineProps({});
const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: langData.base.appframe.system.add,
      type: "primary",
      icon: "Icon-Btn-Add-2",
      onClick: add,
      permissionCode: 'B151',
    },
    {
      selectBind: rows => isBtnDisabled(rows),
      name: '修改',
      permissionCode: 'B152',
      onClick: updateManagerInfo,
    },
    {
      selectBind: rows => isBtnDeleteDisabled(rows),
      permissionCode: 'B153',
      name: '删除',
      onClick: deleteManagerConfig,
    },
  ]);
};

const isBtnDisabled = (rows) => {
  if (rows.length !== 1) {
    _this.$Notify.error({
      message: '请选择一条数据！'
    });
    return true;
  }
}

const isBtnDeleteDisabled = (rows) => {
  if (rows.length < 1) {
    _this.$Notify.error({
      message: '请至少选择一条！'
    });
    return true;
  }
}
const add = () => {
  _this.$openModal(<ManagerConfigSummary />, {
    defaultButton: true,
    title: "新增反馈人员",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((data) => {
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
};

const updateManagerInfo = () => {
  const selectedRow = _this.voList.getSelectedRow();
  _this.$openModal(<ManagerConfigInfo id={selectedRow.id} />, {
    defaultButton: true,
    title: "修改反馈人员",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((res) => {
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
  });
};


const deleteManagerConfig = () => {
  const row = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.voList.deleteRows(row).then((res) => {
        if (!res) {
          _this.$Message.error("删除失败");
        }
      });
    },
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderPayAnother = () => {
  return (
    <DataTable
      dataFormId="rentremind-RentRemindMsgFbConfigList"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
      selectionType={'multiple'}
      refresh={tableRefresh}
    />
  );
};
</script>
