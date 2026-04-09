<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import RecordAudioPreviewList from './RecordAudioPreviewList';
const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);
const formReady = async (volist) => {
  _this.volist = volist;

  _this.volist.setColumnTemplate("file", (text, record, i) => {
    return (
      <div>
        <Download
          action={`/collection/case/downloadCollFile/${record.fileId}`}
          disabled={!record.fileId}
          name="下载"
        />
      </div>
    )
  })
  _this.volist.setColumnTemplate("audioId", (text, record, i) => {

    if (record.videoId === null || record.videoId === "") {
      return (
          <div  >
            <a style="text-decoration: none; cursor: default; opacity: 0.2"  >{'在线听'}</a> &nbsp;
            <a style="text-decoration: none; cursor: default; opacity: 0.2"  >{'下载'}</a>
          </div>
      )
    } else {
      return (
          <div  >
            <a  onClick={() => previewAudios(record)}>{'在线听'}</a> &nbsp;
            <a  onClick={() => downloadCollFile(record)}>{'下载'}</a>
          </div>
      )
    }

  })
};

// 历史催收跟进记录下载
const downloadCollFile = (record) => {
  if (record.videoId === null || record.videoId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }

  const param = {
    soundFileId: record.videoId,
    payerName: record.payerName ? record.payerName : '',
    contractNo: record.contractNo ? record.contractNo : '',
    callTime: record.callTime,
    phone: record.phone ? record.phone : '',
    callId: record.callId
  }

  _this.$openLoading('下载中...')
  _this.$rest.download(`/collection/case/bacthDownloadVideo`,
    'post', param, undefined, 'default', 'after')
    .then(res => { _this.$closeLoading() })
    .catch(err => {
      _this.$closeLoading();
      _this.$Message.error(err.message)
    });
};

const previewAudios = (record) => {
  if (record.videoId === null || record.videoId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }
  _this.$openModal(<RecordAudioPreviewList id={record.id} />, {
    defaultButton: true,
    title: "录音预览",
    width: 400,
    onOk: (modal) => {
      modal.close();
    },
  });
}
const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CasePayerRecordList"
        formReady={formReady}
        contextPath="after"
        params={{
          payer: props.param.payer
        }}
      />
    </div>
  );
};
defineExpose({
  tableRefresh
});
</script>
