<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);
const formReady = async (volist) => {
  _this.volist = volist;
};

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-BankAccountList"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.param.id }}
      />
    </div>
  );
};
</script>
