<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import Audio from '../Untils/Audio';

const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate('operation', (text, record, i) => {
    return (
      <div>
        <a onClick={() => previewAudio(record)}>{'在线听'}</a>
      </div>
    )
  })
};

const previewAudio = (record) => {
  if (record.soundFileId === null || record.soundFileId === "") {
    _this.$Message.error("无录音文件！");
    return;
  }
  _this.$openLoading('加载中...')
  _this.$rest.get(`/collection/case/getRecordFileUrl/${record.id}`, {}, null, 'after')
    .then((data) => {
      _this.$closeLoading()
      if (!data) {
        _this.$Message.error("获取录音文件异常！");
        return;
      }
      const audioUrl = data.data;
      _this.$openModal(<Audio audioUrl={audioUrl} autoPlay={true} />, {
        defaultButton: true,
        title: "录音预览",
        width: 400,
        onOk: (modal) => {
          modal.close();
        },
      });
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
}

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-RecordAudioPreviewList"
        formReady={formReady}
        contextPath="after"
        params={{
          id: props.id
        }}
      />
    </div>
  );
};
</script>
