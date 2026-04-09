<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['projNo']);

let _this  = getCurrentInstance().proxy;



const _render = () => {
  return (
      <Fieldset legend="信审信息">
        <DetailInfo
            dataFormId="contractledger-CreditReviewInfo"
            contextPath="after"
            params={{ projNo: props.projNo }}
            reading={true}
        />
      </Fieldset>
  )
}
</script>