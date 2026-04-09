<!--
 * @Author: rhuang
 * @Date: 2022-05-09 09:40:15
 * @LastEditTime: 2022-05-09 14:54:22
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const props = defineProps({
  param: Object
})
const render = () => {
  return (
      <DetailInfo
          dataFormId="workflow-ProcInstInfo"
          reading={true}
          contextPath={"workflow"}
          params={{
            procId: props.param.procId
          }}/>
  )
}
</script>
<style lang="">

</style>
