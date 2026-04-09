<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import FileUpload from "../Base/FileUpload.vue";
import {onUnmounted} from "vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  contractId: String,
  projManageId: String,
  refreshCallBack: Function,
  readOnly: Boolean,
});
let insThis = {}
const state = reactive({});

onMounted(() => {});

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voList) => {
  insThis.voList = voList;
};

const dataReady = (voList) => {
  insThis.voList = voList;
  voList.setColumnTemplate("operation", (text, record, i) => {
    return (
      !props.readOnly ?
        (
          <div>
            <a onClick={() => handleUpload(record)}>上传</a>
            <span style="width: 10px; display : inline-block;"></span>
            <a onClick={() => handleDownload(record)}>下载</a>
            <span style="width: 10px; display : inline-block;"></span>
            <a onClick={() => handleDelete(record)}>删除</a>
          </div>
        ) : <div></div>
    );
  });
};

const handleUpload = (record) => {
  const uploadRef = ref(null);
  _this.$openModal(
    <FileUpload
      param={{ applyId: props.contractId, ...record }}
      actionUrl={"/contractIssue/contractData/creditSingle/uploadFile"}
      context={"mid"}
      disableOnlineSigning={false}
      showBeforeRent={false}
      ref={uploadRef}
      accept={['.pdf','.doc','.docx']}
      saveCallBack={()=>{
        tableRefresh()
        props.refreshCallBack && props.refreshCallBack()
      }}
    />,
    {
      title: '上传',
      defaultButton: true,
      refresh: tableRefresh,
      onOk: (modal, component, but) => {
        uploadRef.value.uploadFile();
        modal.close();
      },
      onCancel: (modal, component) => {},
    }
  );
};

const handleDownload = (record) => {
  if (record.lastBaseFileId) {
    _this.$rest.download('/esign/download/' + record.lastBaseFileId, 'get', {}, undefined, 'default', 'mid')
  } else {
    _this.$Message.warn('当前未上传文件，无法下载')
  }
};

const handleDelete = (record) => {
  insThis.voList.deleteRow(record).then(res => {
    tableRefresh()
    props.refreshCallBack && props.refreshCallBack()
  })
};

const tableRefresh = () => {
  insThis.voList.refresh();
};

const render = () => {
  return (
    <DataTable
      dataFormId="contractissue-ContractDocumentCreditList"
      formReady={formReady}
      dataReady={dataReady}
      selectionType="multiple"
      contextPath="mid"
      reading={props.readOnly}
      saveMessageEnable={false}
      params={{
        ...props.param,
        contractId: props.contractId || "-1",
        projManageId: props.projManageId,
        signStatus: props.signStatus || "NULL",
      }}
    />
  );
};
</script>
<style lang="less"></style>
