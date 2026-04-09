<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message, Modal, Fieldset } from "@amix/components";
import EquipListSelector from "./EquipListSelector.vue";
import StorageCommentInfo from "./StorageCommentInfo.vue";
import StorageEquipModifier from "./StorageEquipModifier.vue";
import ModifyBrandInfoPicker from "../../Brand/Progress/ModifyBrandInfoPicker.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  storageRecordId: String,
  taskDefKey: String,
  readOnly:Boolean,
  managerId:String,
});

const formReady = (voList) => {
  _this.voList = voList;
  if (props.taskDefKey === 'EquipStorageFlow_01'){
    if (!props.readOnly){
      _this.voList.setColumnVisible('isAgreeStorage', false);
      voList.addButton([
        {
          name: "添加",
          type: "primary",
          onClick: add,
        },
        {
          name: "移除",
          type: "primary",
          onClick: remove,
          selectBind: true,
        }
      ]);
    }
  }
  if (props.taskDefKey === 'EquipStorageFlow_03'){
    if (!props.readOnly){
      voList.addButton([
        {
          name: "修改",
          type: "primary",
          onClick: modify,
          selectBind: true,
        },
        {
          name: "入库意见",
          type: "primary",
          onClick: addComment,
          selectBind: true,
        }
      ]);
    }
  }
  _this.voList.setColumnTemplate('equipCode', (text, record, i) => {
    return (<a onClick={() => modifyEquipInfo(text, record, i)}>{text}</a>)
  })
};

const modifyEquipInfo =(text, record, i) =>{
  _this.$flexTabs.open("修改设备", "Prod/Library/Equip/EquipTab", {
    equipList: [{equipId: record.equipId, operationType: "Storage",readOnly: props.readOnly}],
    modifyFlag: '1',
    readOnly: props.readOnly,
    operationType: "Storage",
    refreshTable:()=>_this.voList.refresh()
  });
}

const add = () => {

  if (props.managerId === null ||  props.managerId === ''){
    _this.$Message.warn("请先维护项目经理");
    return;
  }

  // _this.voList.invoke("getManagerId",{storageRecordId : props.storageRecordId}).then((result) => {
  //   if (result){
      _this.$openModal(<EquipListSelector />, {
        title: "请选择设备",
        defaultButton: true,
        managerId:props.managerId,
        onOk: (modal, component) => {
          const equipIds = component.getSelectedRows().map(item => item.equipId);
          _this.voList
              .invoke("add", {
                storageRecordId: props.storageRecordId,
                equipIds,
              })
              .then((res) => {
                _this.voList.refresh();
                modal.close();
              });
        },
      });
    // }else {
    //
    //
    //   _this.$Message.warn("请先维护项目经理");
    // }
  // })


};

const modify = () => {
  const selected = _this.voList.getSelectedRow();
  _this.$openModal(<StorageEquipModifier equipId = {selected.equipId} storageRecordId = {props.storageRecordId} taskDefKey = {props.taskDefKey}/>, {
    title: "入库设备修改",
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveData((err,value) => {
        if(!err){
          tableRefresh();
          modal.close();
        }
      });
    },
  });
};

const remove = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length <= 0) {
    _this.$Message.warn("请至少选择一条数据")
    return;
  }
  _this.$Modal.confirm({
    title: '确认删除',
    content: '请确认是否删除该记录?',
    onOk: () => {
      _this.voList.deleteRows(selected);
      tableRefresh();
    },
    onCancel: () => {
    }
  })
};

const addComment = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length <= 0) {
    _this.$Message.warn("请至少选择一条数据");
    return;
  }
  var relationRecordIds = selected.map(item => item.relationRecordId);
  _this.$openModal(<StorageCommentInfo relationRecordIds = {relationRecordIds}/>, {
    defaultButton: true,
    title: '入库意见',
    width: '34%',
    onOk: (modal, component, btn) => {
      component.saveData((err,value) => {
        tableRefresh();
        modal.close();
      })
    }
  });
};

const judgeRequired = () => {
  let flag = false;
  const judges = _this.voList.getData().filter(item => !item.isDealerAuthCert || !item.isAgreeStorage);
  if (judges.length > 0) {
    flag = true;
  }
  return flag;
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const render = () => {
  return (
      <div>
        <Fieldset legend="需入库设备列表">
          <DataTable
              dataFormId="equip-EquipStorageRelationList"
              params={{ storageRecordId: props.storageRecordId}}
              formReady={formReady}
              selectionType="multiple"
              pageSize={15}
              contextPath={'Prod'}
          />
        </Fieldset>
      </div>
  );
};
defineExpose({ judgeRequired });
</script>

<style lang="less"></style>
