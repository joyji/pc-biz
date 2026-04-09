<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
const props = defineProps(["param"])
const render = () => {
  return <DataTable dataFormId='imnonletters-ImNonLettersHistoryInfoList' contextPath="after" params={{
    id: props.param.id
  }} />;
}

</script>
<style lang='less'></style>
