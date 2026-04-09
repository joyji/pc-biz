<!--
 * @Author: xhan4
 * @Date: 2022-03-03 17:07:36
 * @LastEditTime: 2022-06-02 16:35:21
 * @LastEditors: xhan4
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps({})
const state = reactive({
  offsetY: 0, // 动态偏移量
  clist: []// 页面展示数据
})
const _this = getCurrentInstance().proxy
const data = []
for (let index = 0; index < 10000; index++) {
  data.push(index)
}
_this.list = data// 上万条总数据
_this.viewH = 200 // 外部box高度
_this.itemH = 20 // 单项高度
_this.scrollH = '' // 整个滚动列表高度
_this.showNum = ''// 可视化高度一次能装
onMounted(() => {
  _this.scrollH = _this.list.length * _this.itemH
  // 计算可视化高度一次能装几个列表, 多设置几个防止滚动时候直接替换
  _this.showNum = Math.floor(_this.viewH / _this.itemH) + 4
  // 默认展示几个
  state.clist = _this.list.slice(0, _this.showNum)
  _this.lastTime = new Date().getTime()
})
const handleScroll = (e) => {
  if (new Date().getTime() - _this.lastTime > 10) {
    const scrollTop = e.target.scrollTop // 滚去的高度
    // 每一次滚动后根据scrollTop值获取一个可以整除itemH结果进行偏移
    // 例如: 滚动的scrllTop = 1220  1220 % this.itemH = 20  offsetY = 1200
    state.offsetY = scrollTop - (scrollTop % _this.itemH)
    // 上面卷掉了多少，就要往下平移多少，不然showNum滚出可视区外了
    state.clist = _this.list.slice(
        Math.floor(scrollTop / _this.itemH), // 计算卷入了多少条
        Math.floor(scrollTop / _this.itemH) + _this.showNum
    )
    _this.lastTime = new Date().getTime()
  }
}

const renderRow = () => {
  return state.clist.map((item, index) => {
    return (
        <div
            class='data_item'
            style={{
              transform: `translateY(${state.offsetY}px)`,
              height: _this.itemH + 'px'
            }}
            key={index}
        >
          {item}
        </div>
    )
  })
}
const render = () => {
  return (
      <div
          class="box"
          style={{height: _this.viewH + 'px', overflowY: 'scroll', width: '200px'}}
          onScroll={handleScroll}
      >
        <div style={{height: _this.itemH * _this.list.length + 'px'}}>
          {renderRow()}
        </div>
      </div>
  )
}
</script>
<style lang='less'>
.data_item {
  text-align: center;
  line-height: 20px;
  border-bottom: 1px solid #e5e7eb;
}
</style>
