<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import LettersNonStandardTaskContactAddList from './LettersNonStandardTaskContactAddList';

const _this = getCurrentInstance().proxy;
const props = defineProps(["basicInfoId", "taskKey", "readOnly", "getCustId"]);
const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
  if (!props.readOnly) {
    voList.addButton([
      {
        name: "新增",
        type: "primary",
        onClick: handleAdd,
      },
      {
        name: "删除",
        selectBind: true,
        onClick: handleDelete,
      },
    ]);
  }
};

const dataReady = async (voList) => {
  _this.voList = voList;
  // 是否收件人
  _this.voList.setColumnTemplate('isRecipient', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
};

// 新增
const handleAdd = () => {
  const custId = props.getCustId();
  if (!custId) {
    _this.$Message.error("请选择合同");
    return;
  }
  _this.$openModal(<LettersNonStandardTaskContactAddList basicInfoId={props.basicInfoId} custId={custId} />, {
    title: '新增联系人',
    width: '88%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      const dataList = component.getDataList();
      if (dataList && dataList.length > 0) {
        const currentList = _this.voList.getData();
        let checkResult = true;
        if (currentList && currentList.length > 0) {
          dataList.forEach(item => {
            const rows = currentList.filter(filterItem => filterItem.recipientId === item.contactsId);
            if (rows && rows.length > 0) {
              checkResult = false;
              _this.$Message.error("请不要添加重复的联系人:" + item.name);
            }
          })
        }
        if (checkResult) {
          _this.voList.addRows(convertContactData(dataList))
          modal.close();
        }

      } else {
        _this.$Message.error("请选择要添加的联系人");
      }
    },
    onCancel: (a, b) => { },
  })
};

const convertContactData = (dataList) => {
  const items = [];
  dataList.forEach(element => {
    items.push({
      recipientUnitName: element.custName,
      recipientUnitId: element.custId,
      recipientName: element.name,
      recipientId: element.contactsId,
      isRecipient: element.isRecipient,
      mobile: element.mobilePhone,
      contactsEmail: element.email
    });
  });
  return items;
}

// 删除
const handleDelete = () => {
  _this.$Modal.confirm({
    title: '删除确认',
    content: '是否确定删除？',
    onOk: () => {
      _this.voList.removeRows(_this.voList.getSelectedRows());
    }
  });
};


const render = () => {
  return (
    <DataTable
      dataFormId="letters-LettersNonStandardTaskContactList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ basicInfoId: props.basicInfoId }}
      selectionType="multiple"
    />
  );
};

defineExpose({
  _this
})
</script>
