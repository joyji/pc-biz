<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

import { rest } from '@amix/components';

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;
};

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-InvoiceList"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.param.id }}
      />
    </div>
  );
};
</script>
