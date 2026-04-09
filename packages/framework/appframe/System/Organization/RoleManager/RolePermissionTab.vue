<template>
    <component :is="_renderRolePermissionTab"/>
</template>
<script lang="jsx" setup>
import PermissionList from "./PermissionList.vue";


let _this  = getCurrentInstance().proxy
const props = defineProps({
  roleId: String,
  roleCode: String,
  readOnly:Boolean,
})

const _renderRolePermissionTab = () => {
  return (<PermissionList roleId={props.roleId} roleCode={props.roleCode} readOnly={props.readOnly}/>)
}
</script>