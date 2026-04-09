<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import classNames from 'classnames'

const props = defineProps({
  fold: {
    type: Boolean,
    default: false
  },
  direction: {
    default: 'vertical'
  },
  number: Number,
  dragLine: String
})

const foldCta = ref(null)
const dragL = ref(null)

const state = reactive({
  visible: false,
  foldW: 0
})

let timer = null
let preW = props.number

const _this = getCurrentInstance().proxy

watch(() => props.fold, (newData, oldData) => {
  if (!newData) {
    timer = setTimeout(() => {
      state.visible = true
    }, 100)
  } else {
    state.visible = false
  }
})

onMounted(() => {
  foldCta.value.addEventListener('mousedown', handleMouseDown)
})

onBeforeUnmount(() => {
  timer && clearTimeout(timer)
  foldCta.value.removeEventListener('mousedown', handleMouseDown)
})

const handleMouseDown = (e) => {
  if (e.target === dragL.current) {
    let _foldW;
    const _body = document.querySelector('body')
    document.onmousemove = (e2) => {
      _body.style.cursor = 'e-resize'
      const mvDistan = e2.pageX - e.pageX
      _foldW = props.dragLine === 'left' ? preW + mvDistan : preW - mvDistan
      if (_foldW < 500) {
        state.foldW = _foldW
      } else {
        preW = 500
        _body.style.cursor = ''
      }
    }
    document.onmouseup = () => {
      _foldW && (preW = _foldW)
      _body.style.cursor = ''
      document.onmousemove = null
      document.onmouseup = null
    }
  }
}

const render = () => {
  const _classes = classNames({
    [`ro-${props.direction}-foldflip`]: true
  })

  const _lineClass = classNames({
    [`ro-${props.direction}-foldflip-line${props.dragLine ? props.dragLine : 'none'}`]: !!props.dragLine
  })

  const ctaStyle = props.direction !== 'vertical'
      ? {width: props.fold ? '0px' : `${state.foldW}px`}
      : {height: props.fold ? '0px' : `${props.number}px`}

  return (
      <div class={_classes} ref={foldCta} style={ctaStyle}>
        <div class={`ro-${props.direction}-foldflip-content`}>
          {state.visible ? _this.$slots.default && _this.$slots.default() : null}
        </div>
        <div ref={dragL} class={_lineClass}/>
      </div>
  )
}
</script>

<style lang="less">
@import "./index.less";
</style>
