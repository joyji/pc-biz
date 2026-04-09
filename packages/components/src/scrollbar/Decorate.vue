<template>
  <component :is="_renderDecorate" />
</template>

<script setup lang="jsx">
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { proxy } = getCurrentInstance()
const _this = proxy
_this.timer = null
_this.position = 0
_this.ticking = false
_this.hiddenHeight = 25
_this.hiddenWidth = 17
_this.coefficientX = 1
_this.coefficientY = 1
_this.lastScrollTop = 0
_this.offsetHeight = 0
_this.nodeOffsetHeight = 0
// _this.parentNodeStyle = null;
const props = defineProps({
  com: Object
})
const children = props.com
const instanceRef = ref(null)
const domRef = ref(null)
const innerRef = ref(null)
// const getInstance = (instance) => {
//   let tempInstance = instance
//   if (tempInstance) {
//     const node = instance
//     _this.nodeOffsetHeight = node.parentNode.offsetHeight - node.offsetHeight
//     _this.instance = tempInstance
//   } else {
//     tempInstance = _this.instance
//   }
//   _initScrollBarHandler(tempInstance, true)
// }

const _initScrollBarHandler = (instance, flag) => {
  const node = instance
  if (node) {
    node.style.position = 'relative'
    // node.parentElement.style.height = window.getComputedStyle(node.parentElement.parentElement).height;
    // node.parentElement.style.width = window.getComputedStyle(node.parentElement.parentElement).width;
    // 监听滚动的事件
    _addEventListener(node, 'scroll', _scrollFunc)
    // 初始化水平滚动条
    if (node.offsetWidth < node.scrollWidth) {
      // 如果内容的宽度大于显示的宽度
      // 隐藏默认滚动条
      // 设置组件溢出是可以滚动的
      node.style.overflowX = 'scroll'
      node.style.paddingBottom = _this.hiddenHeight + 'px'
      _hiddenDefaultScrollBar(node, flag, 'height', _this.hiddenHeight)
      _initScrollBarX(node)
    } else {
      _hiddenScrollBarX(node)
    }

    if (node.offsetHeight < node.scrollHeight) {
      // 隐藏默认滚动条
      node.style.overflowY = 'scroll'
      node.style.paddingRight = _this.hiddenWidth + 'px'
      _hiddenDefaultScrollBar(node, flag, 'width', _this.hiddenWidth)
      _initScrollBarY(node)
    }
  }
}

const _hiddenDefaultScrollBar = (node, flag, field, fieldValue) => {
  if (flag) {
    const nodeHeight = node.getBoundingClientRect()[field]
    node.style[field] = nodeHeight + fieldValue + 'px'
  }
}

const _initScrollBarX = node => {
  const scrollBarXNode = node.parentNode.children[2]
  scrollBarXNode.style.height = '10px'
  const scrollBarX = scrollBarXNode.children[0]
  const scrollBarXNodeWidth = node.offsetWidth
  const coefficientX = scrollBarXNodeWidth / node.scrollWidth
  scrollBarX.style.width = (coefficientX * scrollBarXNodeWidth) + 'px'
  const _startScrollMoveHandler = (downEvent) => {
    downEvent.stopPropagation()
    const marginLeft = _rmPX(scrollBarX.style.marginLeft)
    const scrollBarXNodeRect = scrollBarXNode.getBoundingClientRect()
    const scrollBarXWidth = _rmPX(scrollBarX.style.width)
    // 鼠标点击水平滚动条的时候开始监听
    const _startScrollMove = e => {
      window.requestAnimationFrame(() => {
        // 计算水平移动的距离
        const moveX = e.clientX - downEvent.clientX
        // 计算边界
        if (marginLeft < 0) {
          node.scrollLeft = 0
        } else if (marginLeft >= scrollBarXNodeRect.width - scrollBarXWidth) {
          node.scrollLeft = (node.scrollWidth - node.offsetWidth) / _this.coefficientX
        } else {
          node.scrollLeft = (marginLeft + moveX) / _this.coefficientX
        }
      })
    }
    const _startScrollMoveUp = () => {
      window.removeEventListener('mousemove', _startScrollMove)
      window.removeEventListener('mouseup', _startScrollMoveUp)
    }
    window.addEventListener('mousemove', _startScrollMove)
    window.addEventListener('mouseup', _startScrollMoveUp)
  }
  // 增加拖动事件
  _addEventListener(scrollBarX, 'mousedown', e => _startScrollMoveHandler(e))
  _this.coefficientX = coefficientX
}

const _hiddenScrollBarX = node => {
  const scrollBarXNode = node.parentNode.children[2]
  scrollBarXNode.style.height = '0px'
}

const _showScrollBarY = node => {
  const scrollBarYNode = node.parentNode.children[0]
  const scrollBarYNodeBar = scrollBarYNode.children[0]
  scrollBarYNodeBar.style.display = 'block'
}

const _initScrollBarY = node => {
  const scrollBarYNode = node.parentNode.children[0]
  const scrollBarYNodeHeight = node.parentNode.offsetHeight - _this.nodeOffsetHeight
  scrollBarYNode.style.height = scrollBarYNodeHeight + 'px'
  scrollBarYNode.style.top = 'auto'
  const scrollBarYNodeBar = scrollBarYNode.children[0]
  scrollBarYNodeBar.style.zIndex = 4
  const coefficientY = scrollBarYNodeHeight / node.scrollHeight
  const scrollBarYNodeBarHeight = scrollBarYNodeHeight * coefficientY
  scrollBarYNodeBar.style.height = scrollBarYNodeBarHeight + 'px'
  _this.coefficientY = coefficientY
}

const _hiddenScrollBarY = node => {
  const scrollBarYNode = node.parentNode.children[0]
  const scrollBarYNodeBar = scrollBarYNode.children[0]
  scrollBarYNodeBar.style.display = ''
}

const _rmPX = str => {
  if (str && str.length > 2 && str.endsWith('px')) {
    return parseInt(str.substring(0, str.length - 2), 10)
  }
  return 0
}

const _scrollFunc = e => {
  const currentTarget = e.currentTarget
  _this.position = window.scrollY
  if (!_this.ticking) {
    // 使用window自带的方法，优化性能，防止滚动的过程中频繁操作影响性能
    window.requestAnimationFrame(() => {
      const scrollBarYNode = currentTarget.parentNode.children[0]
      const scrollBarYNodeBar = scrollBarYNode.children[0]
      const scrollBarXNode = currentTarget.parentNode.children[2]
      const scrollBarXNodeBar = scrollBarXNode.children[0]
      // 判断是水平滚动还是垂直滚动
      if (currentTarget.scrollTop === _this.lastScrollTop) {
        // 水平滚动
        const margin = currentTarget.scrollLeft * _this.coefficientX
        scrollBarXNodeBar.style.marginLeft = margin + 'px'
      } else {
        _this.lastScrollTop = currentTarget.scrollTop
        // 垂直滚动
        // 初始化滚动条
        _showScrollBarY(currentTarget)
        // 500毫秒内没有滚动的话，就隐藏垂直滚动条
        if (_this.timer) {
          clearTimeout(_this.timer)
        }
        _this.timer = setTimeout(() => {
          _hiddenScrollBarY(currentTarget)
        }, 500)
        const margin = currentTarget.scrollTop * _this.coefficientY
        scrollBarYNodeBar.style.marginTop = margin + 'px'
      }
      _this.ticking = false
    })
  }
  _this.ticking = true
}

const _renderXScrollBar = () => {
  return (
    <div class={`${_prefix}-scroller-x-wrapper`} style={{ marginTop: -_this.hiddenHeight }}>
      <div class={`${_prefix}-scroller-x-bar`}>{ }</div>
    </div>
  )
}

const _renderYScrollBar = () => {
  const scrollYWrapperStyle = {}
  return (
    <div class={`${_prefix}-scroller-y-wrapper`} style={scrollYWrapperStyle}>
      <div class={`${_prefix}-scroller-y-bar`}>{ }</div>
    </div>
  )
}

const _addEventListener = (node, fucName, fuc) => {
  if (node.addEventListener) {
    node.addEventListener(fucName, fuc, false)
  }
}

const _removeEventListener = (node, fucName, fuc) => {
  if (node.addEventListener) {
    node.removeEventListener(fucName, fuc, false)
  }
}

onMounted(() => {
  _this.nodeOffsetHeight = domRef.value.offsetHeight - instanceRef.value.offsetHeight
  _initScrollBarHandler(instanceRef.value, true)
})

// 数据发生变化或者页面重新渲染的时候需要更新滚动条
onUpdated(() => {
  _initScrollBarHandler(instanceRef.value)
})

// 清除所有的监听和定时器
onBeforeUnmount(() => {
  if (_this.timer) {
    clearTimeout(_this.timer)
  }
  if (instanceRef.value) {
    _removeEventListener(instanceRef.value, 'scroll', _scrollFunc)
  }
})

const _renderDecorate = () => {
  return (<div style={{ height: '100%', width: '100%', position: 'relative' }} ref={domRef}>
    {_renderYScrollBar()}
    <div ref={instanceRef}>
      {children}
    </div>
    {_renderXScrollBar()}
  </div>)
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
