<!--
 * @Author: xhan4
 * @Date: 2022-05-06 14:18:19
 * @LastEditTime: 2022-05-06 14:24:20
 * @LastEditors: xhan4
 * @Description: MileStoneCase
-->
<template>
  <component :is="_renderMileStoneCase"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const state = reactive({
  dataSource: [],
  toggle: false
})

onMounted(
    () => {
      _this.$rest.get('/landMark/getLandmark/L00001/').then((ret) => {
        state.dataSource = ret
      }).catch((e) => {
        _this.$Modal.error({
          title: langData.base.appframe.showCase.getDataFailed,
          content: e.message
        })
      })
    }
)

const _handleClick = (value) => {
  console.log(value)
  _this.$Message.info('Don\'t touch me,you bad guy')
}

const _renderMileStoneCase = () => {
  return (
      <div class='milestone-showcase-container'>
        <MileStone
            dataSource={state.dataSource}
            handleClick={_handleClick}
        />
      </div>
  )
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
