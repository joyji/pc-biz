<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset, Message} from "@amix/components";
import BrandGroupInfo from './BrandGroupInfo.vue'
let _this  = getCurrentInstance().proxy;
const props = defineProps([]);


const formReady = (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "新增",
      type: "primary",
      onClick: addGroup,
    },
    {
      name: "修改",
      type: "primary",
      onClick: editGroup,
    },
    {
      name: "删除",
      type: "primary",
      onClick: delGroup,
    }
  ]);
};

const addGroup = () => {
  addBrandGroup().then(groupId => {
    tableRefresh();
    _this.$openModal(<BrandGroupInfo groupId = {groupId}/>, {
      defaultButton: true,
      title: '新增品牌分组',
      width: '600px',
      onOk: (modal, component, btn) => {
        component.saveInfo((err, value) => {
          if (!err) {
            modal.close();
            tableRefresh()
            // eslint-disable-next-line no-debugger
          } else {
            btn.setLoading(false)
          }
        })
      }
    })
  });
};

const addBrandGroup = () => {
  return _this.voList.invoke('addBrandGroup');
}

const editGroup = () => {
  const selectedRow = _this.voList.getSelectedRow()
  if (!selectedRow) {
    Message.warn("请选择一条数据");
    return;
  }
  _this.$openModal(<BrandGroupInfo groupId = {selectedRow.groupId}/>, {
    defaultButton: true,
    title: '修改品牌分组',
    width: '600px',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
          // eslint-disable-next-line no-debugger
        } else {
          btn.setLoading(false)
        }
      })
    }
  })
};

const delGroup = () => {
  const selectedRow = _this.voList.getSelectedRow()
  if (!selectedRow) {
    Message.warn("请选择一条数据");
    return;
  }
  _this.$Modal.confirm({
    title: '确认删除',
    content: '请确认是否删除记录?',
    onOk: () => {
      _this.voList.deleteRow(_this.voList.getSelectedRow())
      tableRefresh();
    }
  })
};

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="brand-BrandGroupList"
          formReady={formReady}
          pageSize={15}
          contextPath={'Prod'}
      />
    </div>
  );
};
</script>

<style lang="less"></style>
