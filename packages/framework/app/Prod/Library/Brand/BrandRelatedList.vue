<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset, Message} from "@amix/components";
let _this  = getCurrentInstance().proxy;
const props = defineProps(['groupId']);


const formReady = (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "新增",
      type: "primary",
      onClick: addRelation,
    },
    {
      name: "删除",
      type: "primary",
      onClick: delRelation,
      selectBind: true,
    }
  ]);
};

const brandSelectorFormReady = (voList) => {
  _this.brandSelectorVoList = voList;
};

const addRelation = () => {
  _this.$openModal(<DataTable selectionType="multiple" title dataFormId="brand-BrandSelector" formReady={brandSelectorFormReady}/>, {
    title: '请选择品牌',
    width:'50%',
    defaultButton: true,
    onOk: (modal) => {
      addBrandRelation(_this.brandSelectorVoList.getSelectedRows()).then((res) => {
        modal.close();
        tableRefresh();
      }).catch((err) => {
        Message.warn(err.message);
      });
    },
  })
};

const addBrandRelation = (rows) => {
  // row.groupId = props.groupId;
  return _this.voList.invoke('addBrandRelation',{object:rows,groupId:props.groupId});
}

const delRelation = () => {
  _this.voList.deleteRow(_this.voList.getSelectedRow())
  tableRefresh();
};

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
      <Fieldset legend={"品牌信息"}>
        <DataTable
            dataFormId="brand-BrandRalatedList"
            formReady={formReady}
            params={{ groupId : props.groupId}}
            pageSize={15}
            contextPath={'Prod'}
        />
      </Fieldset>
  );
};
</script>

<style lang="less"></style>
