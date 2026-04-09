<template>
    <component :is="_renderToolBar" />
</template>
<script setup lang="jsx">
import { Tooltip } from 'ant-design-vue'
import prevPage from './media/img/prev-page.svg'
import nextPage from './media/img/next-page.svg'
import enlargeMark from './media/img/enlarge-mark.svg'
import lessenMark from './media/img/lessen-mark.svg'
import leftRotateMark from './media/img/left-rorate-mark.svg'
import rightRotateMark from './media/img/right-rorate-mark.svg'
import resetMark from './media/img/reset-mark.svg'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  prefix: {
    type: String,
    default: 'ro'
  },
  suffix: String,
  title: String

})
// 图片拖拽
_this.move = 0
// 图片旋转
_this.current = 0
onMounted(
  () => {
    const id = parseUrl()
    const box = document.querySelector(`#${id}`)
    const sectionBox = document.querySelector(`.${_prefix}-fileTree-resource`)
    sectionBox.style.overflowY = 'auto'
    box.classList.add('toolbarContainer') // 隐藏滚动条
    _this.selected = document.querySelector('.ant-tree-treenode-selected')
    if (!_this.selected.previousElementSibling) {
      _this.prev.style.opacity = 0.6
    }
    if (_this.selected.nextElementSibling) {
      _this.next.style.opacity = 0.6
    }

    if (props.suffix === 'img') {
      _this.img = document.querySelector(`.${_prefix}-fileTree-resource-img`)
      sectionBox.style.overflowY = 'hidden'
      dragInit(_this.img)
    }
  }
)
const parseUrl = () => {
  const hash = window.location.hash
  let paramStr = ''
  let param = {}
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    console.log(e)
  }
  _this.page_id = param.__id
  return param.__id
}

// 上一个下一个
const handleFile = (type) => {
  if (type === 'prev') {
    const prev = _this.selected.previousElementSibling && _this.selected.previousElementSibling.children[1]
    if (prev) {
      prev.click()
      _this.next.style.opacity = 1
    } else {
      _this.prev.style.opacity = 0.6
    }
  } else if (type === 'next') {
    const next = _this.selected.nextElementSibling && _this.selected.nextElementSibling.children[1]
    if (next) {
      next.click()
      _this.prev.style.opacity = 1
    } else {
      _this.next.style.opacity = 0.6
    }
  }
}

const imgMouseOver = () => {
  _this.move = 0
}
const imgMouseMove = (img) => {
  if (_this.move) {
    img.style.left = (window.event.x / _this.imgZoom - _this.X1) + 'px'
    img.style.top = (window.event.y / _this.imgZoom - _this.Y1) + 'px'
  }
}
const imgMouseStop = () => {
  window.event.returnValue = false
}
const imgMouseDown = (img) => {
  _this.X1 = window.event.x / _this.imgZoom - parseInt(img.style.left)
  _this.Y1 = window.event.y / _this.imgZoom - parseInt(img.style.top)
  _this.move = 1
}
const imgMouseUp = () => {
  _this.move = 0
}
const imgMouseWheel = (e) => {
  e = e || window.event
  if (e.wheelDelta) {
    if (e.wheelDelta > 0) {
      imgToSize(true)
    }
    if (e.wheelDelta < 0) {
      imgToSize(false)
    }
  } else if (e.detail) {
    if (e.detail > 0) {
      imgToSize(true)
    }
    if (e.detail < 0) {
      imgToSize(false)
    }
  }
}

const dragInit = (img) => {
  img.style.left = 0
  img.style.top = 0
  img.style.zoom = '80%'
  _this.imgZoom = 0.8
  img.onmouseover = imgMouseOver
  img.onmousemove = () => imgMouseMove(img)
  img.onmousedown = () => imgMouseDown(img)
  img.onmouseup = imgMouseUp
  img.ondragstart = imgMouseStop
  img.onmousewheel = imgMouseWheel
}

// 图片放大
const imgToSize = (bool) => {
  const zoom = _this.img.style.zoom
  if (!bool && parseInt(zoom) <= 10) return
  if (bool && parseInt(zoom) >= 500) return
  _this.img.style.zoom = parseInt(zoom) + (bool ? 10 : -10) + '%'
  _this.imgZoom = parseInt(_this.img.style.zoom) / 100
}

// 图片旋转
const imgRoll = (direction) => {
  if (direction === 'left') {
    _this.current = (_this.current - 90) % 360
  } else if (direction === 'right') {
    _this.current = (_this.current + 90) % 360
  }
  _this.img.style.transform = 'rotate(' + _this.current + 'deg)'
}

// 图片还原
const imgRestore = () => {
  if (_this.img) {
    dragInit(_this.img)
  }
}

const _renderToolBar = () => {
  return (
            <div class={`${_prefix}-fileTree-toolBar`} >
                <div class={`${_prefix}-fileTree-toolBar-btn`}>
                    <Tooltip title="上一个">
                        <span onClick={() => handleFile('prev')}>
                            <img src={prevPage} ref={instance => _this.prev = instance} />
                        </span>
                    </Tooltip>
                    <Tooltip title="下一个">
                        <span onClick={() => handleFile('next')}>
                            <img src={nextPage} ref={instance => _this.next = instance} />
                        </span>
                    </Tooltip>
                </div>
                <div class={`${_prefix}-fileTree-toolBar-detail`}>
                    <span>{props.title}</span>
                </div>
                {
                    props.suffix === 'img'
                      ? <div class={`${_prefix}-fileTree-toolBar-tools`}>
                        <Tooltip title="放大">
                            <span onClick={() => imgToSize(true)}>
                                <img src={enlargeMark} />
                            </span>
                        </Tooltip>
                        <Tooltip title="缩小">
                            <span onClick={() => imgToSize(false)}>
                                <img src={lessenMark} />
                            </span>
                        </Tooltip>
                        <Tooltip title="左旋">
                            <span onClick={() => imgRoll('left')}>
                                <img src={leftRotateMark} />
                            </span>
                        </Tooltip>
                        <Tooltip title="右旋">
                            <span onClick={() => imgRoll('right')}>
                                <img src={rightRotateMark} />
                            </span>
                        </Tooltip>
                        <Tooltip title="还原">
                            <span onClick={imgRestore}>
                                <img src={resetMark} />
                            </span>
                        </Tooltip>
                    </div>
                      : <div></div>
                }
            </div>
  )
}
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
