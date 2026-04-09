<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Message, Upload } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(["basicInfoId", 'readOnly', 'taskKey', 'isDone']);

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;

  if (!props.readOnly) {
    // 是否保存业务数据， 如果是首岗上传，因为有保存按钮的操作，是在保存后执行保存文件动作，非首岗上传文件则是上传即保存
    // let isSaveBiz = props.readOnly ? 1 : 0;
    _this.voList.addTemplate([
      <Upload
        key={Math.uuid()}
        classType='primary'
        action={`/letters/uploadFile/1/${props.basicInfoId}`}
        onChange={onChangeUploadFile}
        name={"上传"}
      />
    ]);

    _this.voList.addButton([
      {
        name: "批量下载",
        type: "primary",
        selectBind: true,
        onClick: handleDownload,
      },
      {
        name: "删除",
        selectBind: true,
        onClick: handleDelete,
      },
    ]);
  } else {
    _this.voList.addButton([
      {
        name: "下载",
        type: "primary",
        selectBind: true,
        onClick: handleDownload,
      }
    ]);
  }
};

const dataReady = async (voList) => {
  _this.voList = voList;
  // 是否收件人
  _this.voList.setColumnTemplate('fileSize', (text, record, i) => {
    return (text / 1024).toFixed(2) + ' KB';
  });
};

// 上传回调
const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.info('上传成功')
    _this.voList.refresh();
    // _this.voList.addRows([data.response.data]);
  } else if (fileStatus === 'uploading') {
    // Message.info('上传中')
  } else {
    Message.info('上传失败')
  }
}

// 删除
const handleDelete = () => {
  _this.$Modal.confirm({
    title: '删除确认',
    content: '是否确定删除？',
    onOk: () => {
      _this.voList.deleteRows(_this.voList.getSelectedRows());
      _this.voList.refresh();
      // _this.voList.removeRows(_this.voList.getSelectedRows());
    }
  });
};


// 下载
const handleDownload = () => {
  const fileList = _this.voList.getSelectedRows();
  const result = fileList.map(it => {
    return { fileName: it.fileName, fileId: it.fileId }
  })
  _this.$rest.download('/letters/download', 'post', JSON.stringify({ fileList: result }), null, 'postJson', 'after');
};

const render = () => {
  return (
    <DataTable
      dataFormId="letters-LettersNonStandardTaskFileList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ basicInfoId: props.basicInfoId }}
      selectionType="multiple"
    />
  );
};

defineExpose({ _this });
</script>
