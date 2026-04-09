<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(["param"]);
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CaseCollEquipList"
        params={{ contractId: props.param.contractId }}
        contextPath="after"
      />
    </div>
  );
};
</script>
