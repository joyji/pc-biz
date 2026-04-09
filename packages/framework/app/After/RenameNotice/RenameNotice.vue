<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {AddButton, Fieldset, Message, TextArea, Upload} from "@amix/components";
import {reactive} from "vue";

let _this = getCurrentInstance().proxy;
const state = reactive({
  fileName: '',
  seqNo: '',
  uploading: false,
  tempNo: '',
  contractNo: '',
  prefileName: '',
  prefileId: '',
  content:'',
  subject:''
})


const formReady =(voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '发送信息',
      type: "primary",
      // permissionCode: 'B538',
      onClick: sendMessage
    },
  ]);
}

const dataReady=(voList)=>{
  _this.voList = voList;
  _this.voList.setColumnTemplate('file', (text, record, i) => {
      if(record.fileId === null){
        return '';
      }else{
        return <div>
          <a onClick={() => eyePreviewFile(record)}>查看附件</a>
        </div>;
      }
  });
}

const _render = () => {
  return (<DataTable
      dataFormId="letters-RenameNoticeRecordList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType='multiple'
      pageSize={20}
      autoScroll={true}
  />)
}

const sendMessage = () => {
  let param ={};
  let selectedRows = _this.voList.getSelectedRows();
  let ids = [];
  if(selectedRows && selectedRows.length > 0){
    ids = selectedRows.map(item => item.id);
  }
  param.id = ids;
  const searchValues = _this.voList.getSearchValues();
  if (searchValues && searchValues.type === 'ad') {
    const values = searchValues.values
    if (values.accountNo !== undefined) {
      param.accountNo = values.accountNo.value
    }
  }
  _this.$openLoading('', 2000);
  _this.$rest.post('/notice/sendMessage', param, null, 'after').then((res) => {
    if(res.code==='00000000') {
      Message.success("成功")
    }else{
      Message.success(res.msg)
    }
  }).catch((res) => {
    Message.error("发送失败")
  }).finally(() => {
    _this.$closeLoading();
  })
}

const genFile = () => {
  if (state.tempNo === '') {
    Message.info('模板编号必填');
    return;
  }
  if (state.contractNo === '') {
    Message.info('合同编号必填');
    return;
  }
  if (state.fileName === '') {
    Message.info('文件名称必填');
    return;
  }
  _this.$openLoading('', 2000);
  _this.$rest.post('/notice/createFile', {
    tempfileNo: state.tempNo,
    contractNo: state.contractNo,
    createFileName: state.fileName,
  }, null, 'after').then((res) => {
    if (res !== null && res.code === "00000000") {
      state.seqNo = res.data.seqs;
      state.prefileName = res.data.content;
      state.prefileId = res.data.receiver;
    } else {
      Message.error(res.msg)
    }
  }).catch((res) => {
    Message.error(res.msg)
  }).finally(() => {
    _this.$closeLoading();
  })
}

const upload = (fileStatus, res, instance) => {
  if (fileStatus === 'done') {
    state.uploading = false;
    if (data.response.code === '00000000') {
      Message.success('上传成功');
      state.seqNo = res.response.data;
    } else {
      console.log(res);
      Message.error("上传失败，请稍后再试")
    }
  } else if (fileStatus === 'error') {
    console.log(res);
    Message.error("上传失败，请稍后再试")
  }
}

const eyePreviewFile = (record) => {
  _this.$previewDocument({fileId: record.fileId, fileName: record.fileName})
}

</script>

<style scoped>

.bordered-box {
  border: 2px solid #333; /* 2像素宽、实线、深灰色边框 */
  border-radius: 8px; /* 可选：圆角 */
  padding: 20px;
  margin-bottom: 10px; /* 可选：内边距 */
}

</style>


