<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import CardBox from './CardBox'


let _this  = getCurrentInstance().proxy
const props = defineProps(['hover', 'node', 'modalCache', 'delay'])

const state = reactive({
  hover: props.hover,
  width: '26px',
  height: '40px',
  forbidParentPointerEvents: false,
  transform: 'translateX(0)'
})

onMounted(() => {
  const {offsetWidth, offsetHeight} = _this.instance;
  _this.offsetHeight = offsetHeight;
  _this.offsetWidth = offsetWidth;
  state.width = offsetWidth
  state.height = offsetHeight
  closeNotify();
})

onUnmounted(() => {
  _this.cardTimer && clearTimeout(_this.cardTimer);
})

const getNotify = () => {
  if (_this.cardTimer) {
    clearTimeout(_this.cardTimer)
  }
  if (!state.hover) {
    state.hover = true
    state.height = _this.offsetHeight
    state.width = _this.offsetWidth
    state.transform = 'translateX(0)'
  }
}
const closeNotify = () => {
  const {delay = 2500} = props;
  _this.cardTimer = setTimeout(() => {
    if (state.hover || state.hover === null) {
      state.hover = false
      state.height = '40px'
      state.width = '26px'
      state.transform = 'translateX(280px)'
    }
  }, delay)
}

const closeIcon = () => {
  state.hover = false
  state.forbidParentPointerEvents = true
  state.height = '40px'
  state.width = '26px'
  state.transform = 'translateX(280px)'
  state.forbidParentPointerEvents = false
}

const render = () => {
  const {hover, width, height, forbidParentPointerEvents, transform} = state;
  return (
      <div className="innerContainer" style={{width, height: _this.offsetHeight}}>
        <div onMouseenter={getNotify} onMouseleave={closeNotify}
             style={{width, height, pointerEvents: forbidParentPointerEvents ? 'none' : 'unset'}}
        >
          <div
              className="innerNotify"
              ref={inst => _this.instance = inst}
              style={{pointerEvents: hover ? 'unset' : 'none', transform}}
          >
            <CardBox closeIcon={closeIcon} modalCache={props.modalCache}/>
          </div>
          <span className="innerCard" style={{display: (hover || hover === null) ? 'none' : 'block'}}>
              <Icon type="Icon-Menu-Left2"/>
          </span>
        </div>
      </div>
  )
}
</script>

<style lang="less">
@import "./style.less";
</style>
