<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate("operate", (text, record, i) => {
    return (
        <div>
          <Download
              action={`/file/opr/downloadFileByFileId/${record.fileId}`}
              name="下载"
              contextPath={'config'}
              params = {{filename: record.exportFileName}}
          />
        </div>
    )
  })
}

const dataReady = (volist) => {
  _this.volist = volist;
}


const render = () => {
  return <DataTable
      dataFormId='common-exportedTask'
      formReady={formReady}
      dataReady={dataReady}
      contextPath="config"/>;
}

defineExpose({
  _this
})
</script>


