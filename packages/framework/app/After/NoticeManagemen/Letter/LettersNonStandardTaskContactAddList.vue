<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;
const props = defineProps(["basicInfoId", "custId"]);

const state = reactive();

const formReady = async (voList) => {
  _this.voList = voList;
};

const dataReady = async (voList) => {
  _this.voList.setColumnTemplate('isRecipient', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
  _this.voList.setColumnTemplate('isMiniprogramAllowed', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
};

const getDataList = () => {
  return _this.voList.getSelectedRows();
}

const render = () => {
  return (
    <DataTable
      dataFormId="letters-LettersNonStandardTaskContactAddList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      showPagination={false}
      selectionType="multiple"
      params={{ basicInfoId: props.basicInfoId, custId: props.custId }}
    />
  );
};

defineExpose({
  getDataList,
})
</script>
