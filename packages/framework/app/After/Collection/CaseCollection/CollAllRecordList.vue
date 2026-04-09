<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { Download } from "@amix/components";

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
};

const render = () => {
  return (
    <div>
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
</script>
