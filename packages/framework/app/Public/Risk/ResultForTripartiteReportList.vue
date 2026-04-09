<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
  import {onUnmounted} from "vue";

  let _this  = getCurrentInstance().proxy;
  let insThis = {};
  const props = defineProps(["objectId", "objectType", "readOnly"]);

  onUnmounted(()=>{
    Object.keys(insThis).map(key => {
      insThis[key] = null
    })
    insThis = null
  })

  const formReady = (voList) => {
    insThis.voList = voList;
    insThis.voList.addButton([
      {
        name: "批量下载",
        type: "primary",
        onClick: batchDownload,
      }
    ]);
  };

  const batchDownload = (e, setArg) => {
   
  }

  const dataReady = (voList) => {
    insThis.voList = voList;
    insThis.voList.setColumnTemplate('operation', (text, record, i) => {
      return <div>
        <Icon type="Icon-Btn-Details" disable={!record.fileId} onClick={() => eyePreviewFile(record)}/>
        <Download action={`/common/FileOperateController/downloadFile/${record.fileId}`} disabled={!record.fileId} buttonType={'a'} />
      </div>;
    });
  };

  const eyePreviewFile = (record) => {
    _this.$previewDocument({fileId:record.fileId,fileName:record.name})

    // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
    // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
  }

  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="payapply-PayApplyScheduleList"
          formReady={formReady}
          dataReady={dataReady}
          params={{
            objectId: props.objectId,
            objectType: props.objectType,
          }}
          enableTotal
          showPagination={false}
          contextPath={'pre'}

        />
      </div>
    );
  };
</script>
<style lang="less"></style>