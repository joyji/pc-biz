<!--
 * @Author: xhan4
 * @Date: 2022-05-10 14:08:43
 * @LastEditTime: 2022-05-10 14:16:21
 * @LastEditors: xhan4
 * @Description: PermissionManager
-->
<template>
  <component :is='_renderPermissionManager'/>
</template>

<script lang='jsx' setup>
import DepartmentShare from './DepartmentShare'
import Permission from './Permission'
import LeaderPermission from './LeaderPermission'


let _this  = getCurrentInstance().proxy

const attrs = useAttrs()
const state = reactive({
  share: ''
})

onMounted(() => {
  getSubjectType()
})
const getSubjectType = () => {
  _this.$openLoading()
  _this.$rest.get('/rr/share/getCurUserSubjectType')
      .then((data) => {
        state.share = data
        _this.$closeLoading()
      })
}

const _renderPermissionManager = () => {
  return (
      <div>
        {state.share === 'Admin'
            ? <DepartmentShare {...props} {...attrs} />
            : (state.share === 'DepLeader'
                ? <LeaderPermission {...props} {...attrs} />
                : <Permission {...props} {...attrs} personal={true}/>)}
      </div>
  )
}
</script>
<style lang='less'>

</style>
