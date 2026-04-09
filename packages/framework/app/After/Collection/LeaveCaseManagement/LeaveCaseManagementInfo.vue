<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
};

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-LeaveCaseManagementInfo"
        formReady={formReady}
        params={{ id: props.id }}
        contextPath="after"
      />
    </div>
  );
};
defineExpose({ save });
</script>