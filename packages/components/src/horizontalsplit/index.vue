<template>
  <component :is='_renderHorizontalSplit' />
</template>

<script setup lang="jsx">
import { provide } from 'vue';
import Close from './close.png'
import Open from './open.png'

const COMPONENT_NAME = 'RoHorizontalSplit'
defineOptions({
  name: COMPONENT_NAME,
})

const { proxy } = getCurrentInstance()
const _this = proxy
let horizontalSplitThis = {}
horizontalSplitThis.defaultChildWidth = 50
horizontalSplitThis.defaultOptWidth = 10
horizontalSplitThis.instances = {}
horizontalSplitThis.left_inst = null
horizontalSplitThis.right_inst = null
horizontalSplitThis.splitId = null // 中间分割线的id
horizontalSplitThis.leftDivId = null // 左侧区域的id
horizontalSplitThis.rightDivId = null // 右侧区域的id
horizontalSplitThis.parentDivId = null // 最外层父级的id
horizontalSplitThis.currSplitStatus = null // 当前分屏状态，split左右分，left左侧div全屏，right右侧div全屏
const props = defineProps({
  //默认分割宽度
  defaultSplitWidth: {
    type: Array,
    default: () => [50, 50]
  },
  //是否自定义分割
  customSplit: {
    type: Boolean,
    default: false
  },
  //是否单一
  isSingle:{
    type:Boolean
  } ,
  //分割线高度
  height:{
    type:String
  }  ,
  //点击分割线时调用的函数
  clickSplit: {
    type:Function
  },
  horizontal:{
    type:Boolean,
    default:true
  },
  click:Function
  
})
const state = reactive({
  horizontal: props.horizontal,
  positon:true
})
onMounted(()=>{
  if(state.horizontal){
    iconClick('right')
  }
})
watch(() => props.horizontal, (newhorizontal,oldhorizontal) => {
 if(newhorizontal){
  iconClick('right')
}

})
const registerSplitChange = (id, instance) => {
  horizontalSplitThis.instances[id] = instance
}
const _removeSplitChange = (id) => {
  delete horizontalSplitThis.instances[id]
}
provide('HorizontalSplitContext', {
  registerSplitChange,
  _removeSplitChange
})

onBeforeMount(() => {
  // horizontalSplitThis.splitId = getRandomChar('split_')
  horizontalSplitThis.leftDivId = getRandomChar('left_')
  horizontalSplitThis.rightDivId = getRandomChar('right_')
  horizontalSplitThis.parentDivId = getRandomChar('parent_')
})

const getRandomChar = (prefix) => {
  let str = prefix
  for (let index = 0; index < 8; index++) {
    str += String.fromCharCode(
      Math.floor(Math.random() * 26) + 'a'.charCodeAt(0)
    )
  }
  return str
}

// const getChildContext() {
//         return {
//             registerSplitChange: this._registerSplitChange,
//             removeSplitChange: this._removeSplitChange,
//         };
//     }

const iconClick = (type) => {
  state.position = type==='right'
  props.click&&props.click(type)
  const left = horizontalSplitThis.left_inst
  const right = horizontalSplitThis.right_inst
  if (type === 'left') {
    if (right.style.display === 'none') {
      state.horizontal = true
      right.style.display = 'block'
    } else {
      state.horizontal = false
      left.style.display = 'none'
    }
  } else {
    if (left.style.display === 'none') {
      state.horizontal = true
      left.style.display = 'block'
    } else {
      state.horizontal = false
      right.style.display = 'none'
    }
  }
  Object.keys(horizontalSplitThis.instances).forEach((id) => {
    horizontalSplitThis.instances[id]()
  })
  setParent()
}
const setParent = () => {
  let currSplitStatus
  const left = horizontalSplitThis.left_inst
  const right = horizontalSplitThis.right_inst
  if (left.style.display === 'none') {
    currSplitStatus = 'right'
  } else if (right.style.display === 'none') {
    currSplitStatus = 'left'
  } else {
    currSplitStatus = 'split'
  }
  if (props.clickSplit) {
    props.clickSplit(currSplitStatus)
  }
  horizontalSplitThis.currSplitStatus = currSplitStatus
}
const LR_EXPAND = (flag) => {
  const left = horizontalSplitThis.left_inst
  const right = horizontalSplitThis.right_inst
  if (flag === 'right') {
    left.style.display !== 'none' ? left.style.display = 'none' : left.style.display = ''
    return left.style.display !== 'none'
  } else {
    right.style.display !== 'none' ? right.style.display = 'none' : right.style.display = ''
    return right.style.display !== 'none'
  }
}
onMounted(() => {
  let mouse_X = 0
  let after_move_x = 0
  let befor_move_X = 0
  // 部分页面由于自身渲染加载较慢的问题，会阻塞监听事件的建立，延迟三秒
  // setTimeout(() => {
  //   document.getElementById(horizontalSplitThis.splitId).addEventListener('mousedown', function (event) {
  //     document.removeEventListener('mousemove', move);
  //     document.removeEventListener('mouseup', up);
  //     console.log('mousedown2');
  //     event.preventDefault();
  //     mouse_X = event.clientX;
  //     befor_move_X = mouse_X;
  //     if (isMove()) {
  //       document.addEventListener('mousemove', move);
  //       document.addEventListener('mouseup', up);
  //     }
  //   });
  // }, 3000)

  function move(m_event) {
    after_move_x = m_event.clientX - befor_move_X
    befor_move_X = m_event.clientX
    // console.log('移动：', m_event.clientX, after_move_x, befor_move_X)
    setSplitWidth(after_move_x)
  }

  function up() {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
  }
})
const isMove = () => {
  const left_div_width = document.getElementById(horizontalSplitThis.leftDivId).offsetWidth
  const right_div_width = document.getElementById(horizontalSplitThis.rightDivId).offsetWidth
  return !(left_div_width < 10 || right_div_width < 10);
}
const setSplitWidth = (after_move_x) => {
  if (document.getElementById(horizontalSplitThis.parentDivId)) {
    const parent_div_width = document.getElementById(horizontalSplitThis.parentDivId).offsetWidth

    const left = horizontalSplitThis.left_inst
    const right = horizontalSplitThis.right_inst

    let left_div_width = document.getElementById(horizontalSplitThis.leftDivId).offsetWidth
    let right_div_width = document.getElementById(horizontalSplitThis.rightDivId).offsetWidth

    // 左移
    if (after_move_x < 0) {
      // 左边减少
      left_div_width = left_div_width - Math.abs(after_move_x)
      if (left_div_width < 10) {
        left_div_width = 10
      }
      left.style.width = `${left_div_width}px`
      left.style.minWidth = `${left_div_width}px`

      // 右边增加
      right_div_width = right_div_width + Math.abs(after_move_x)
      if (right_div_width > parent_div_width - 10) {
        right_div_width = parent_div_width - 10
      }
      right.style.width = `${right_div_width}px`
      right.style.minWidth = `${right_div_width}px`
      // 右移
    } else if (after_move_x > 0) {
      // 左边增加
      left_div_width = left_div_width + Math.abs(after_move_x)
      if (left_div_width > parent_div_width - 10) {
        left_div_width = parent_div_width - 10
      }
      left.style.width = `${left_div_width}px`
      left.style.minWidth = `${left_div_width}px`

      // 右边减少
      right_div_width = right_div_width - Math.abs(after_move_x)
      if (right_div_width < 10) {
        right_div_width = 10
      }
      right.style.width = `${right_div_width}px`
      right.style.minWidth = `${right_div_width}px`
    }
    horizontalSplitThis.currSplitStatus = 'move'
  }
}
const calcWidth = (splitStatus, width) => {
  return splitStatus ? `calc(${width}% - ${horizontalSplitThis.defaultOptWidth}px)` : `calc(${horizontalSplitThis.defaultChildWidth}% - ${horizontalSplitThis.defaultOptWidth}px)`
}
const _renderHorizontalSplit = () => {
  const splitStatus = Array.isArray(_this.$slots.default()) && _this.$slots.default().every(c => !!c)

  return <div
    class={`ro-horizontal-split ro-horizontal-split${!!props.isSingle && state.horizontal}`}
    id={horizontalSplitThis.parentDivId}
    style={{ height: props.height || '100%' }}>
    <div ref={inst => horizontalSplitThis.left_inst = inst} class='ro-horizontal-split-left' id={horizontalSplitThis.leftDivId} style={{
      width: calcWidth(splitStatus, props.defaultSplitWidth[0]),
    }}>
      {_this?.$slots?.default()[0] || _this?.$slots?.default()}
    </div>
    {
      splitStatus ? (
        <Fragment>
          <div class='ro-horizontal-split-opt'
            // id={horizontalSplitThis.splitId}
            style={{ display: props.customSplit ? 'none' : ''}}>
            <div class='ro-horizontal-split-opt-block'>
              {/* <section class='ro-horizontal-split-opt-block-top'>
                <div
                  class='ro-horizontal-split-opt-block-icon'
                  onClick={(e) => iconClick('left')}
                >
                  <span class='ro-horizontal-split-opt-block-icon-top'/>
                </div>
                <div class={'ro-horizontal-split-opt-block-top-triangle'}/>
              </section>

              <section class='ro-horizontal-split-opt-block-bottom'>
                <div
                  class={'ro-horizontal-split-opt-block-bottom-triangle'}/>
                <div
                  class='ro-horizontal-split-opt-block-icon'
                  onClick={(e) => iconClick('right')}
                ><span class='ro-horizontal-split-opt-block-icon-bottom'/></div>
              </section> */}

              {state.position?<img src={Close} style={{cursor:'pointer'}}onClick={(e) => iconClick('left')}/>:<img src={Open} style={{cursor:'pointer'}} onClick={(e) => iconClick('right')}/>}
            </div>
          </div>
          <div ref={inst => horizontalSplitThis.right_inst = inst}
            class={`ro-horizontal-split-right${props.customSplit}`}
            id={horizontalSplitThis.rightDivId}
            style={{
              width: calcWidth(splitStatus, props.defaultSplitWidth[1]),
            }}>
            {_this.$slots.default && _this.$slots.default()[1]}
          </div>
        </Fragment>) : null
    }
  </div>
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>onMounted, 
