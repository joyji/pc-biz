<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;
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
      <DetailInfo dataFormId="collection-CaseCollOverdueInfo"
        params={{ id: props.param.id, contractId: props.param.contractId }}
        contextPath="after"
        reading={true}
      />
    </div>
  );
};
defineExpose({ save });
</script>
