<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

import RecordAudioPreviewList from './RecordAudioPreviewList';


const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  W: 0
});

onMounted(() => {
  state.W = _this.establish.clientWidth * 0.1
})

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

  _this.volist.setColumnTemplate('operation', (text, record, i) => {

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
  _this.volist.setColFixed(["operation"], 'right');
  _this.volist.setColumnTemplate('feedback', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('litigationDetail', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('salaryPayStatus', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
};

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
    <div ref={instance => _this.establish = instance}>
      <DataTable dataFormId="collection-CaseCollAllRecordList"
        formReady={formReady}
        contextPath="after"
        params={{
          id: props.param.id
        }}
      />
    </div>
  );
};
defineExpose({
  tableRefresh
});
</script>
