<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(["param"]);
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CaseCollRentPlanList"
        params={{ contractId: props.param.contractId }}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
      />
    </div>
  );
};
</script>
