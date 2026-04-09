<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import ScrollBySense from './ScrollBySense'
import FoldFlip from '../animation/foldflip'
import { listener } from '@amix/tools'
import EmbedBlock from '@/framework/embedblock';
const { addResizeListenerForDom } = listener

const props = defineProps({
  fold: {
    type: Boolean,
    default: false
  },
  dataSource: Array,
  handleFold: Function
})
const { _prefix } = inject('GLOBAL_CONFIG')
const _this = getCurrentInstance().proxy

const gridBoardRef = ref(null)
const gridItem = ref([])
const gridlayout = ref(null)
const ctaW = ref(0)
const mounted = ref(false)
const layouts = toRef(props.dataSource)
const showLayouts = ref([])

let dragItem = {}
const mouseXY = {"x": null, "y": null};
const DragPos = {"x": null, "y": null, "w": 1, "h": 1, "i": null};
const colNum = 4

watch(layouts, (newVal) => {
  showLayouts.value = newVal.filter(fit => fit.isUsed === 'Y');
}, {immediate: true});


watchEffect(() => {
  layouts.value = props.dataSource
})

onMounted(() => {
  mounted.value = true
  document.addEventListener("dragover", function (e) {
    mouseXY.x = e.clientX;
    mouseXY.y = e.clientY;
  }, false);
})

onBeforeUnmount(() => {
  if (layouts.value.length) {
    const removeResize = addResizeListenerForDom(gridBoardRef.value, getWInfos)
    removeResize()
  }
})

function getWInfos (a) {
  ctaW.value = a[0].width
}

// 尺寸变更后，触发resize事件，使图表resize
const resizedEvent = e => {
  if (document.createEvent) {
    const ev = new Event('resize')
    window.dispatchEvent(ev)
  } else if (document.createEventObject) {
    window.fireEvent('onresize')
  }
}

// 删除item
const delItem = (item) => {
  const delIndex = layout.findIndex(el => el.i === item.i)
  layout.splice(delIndex, 1)
}

const handleConfirm = () => {
  const reqLayouts = layouts.value.filter(item => item.isUsed === 'N')
    .concat(showLayouts.value)
    .map(item => {
      item.sizeH = item.h
      item.sizeW = item.w
      item.axisX = item.x
      item.axisY = item.y
      return item
    })
  _this.$rest.post(`/common/dashboard/save/${_this.$cache.getUser().id}`, reqLayouts).then(
    (ret) => {
      if (ret) {
        _this.$Message.success(langData.base.appframe.common.saveSuccess)
        props.handleFold()
      } else {
        _this.$Message.error(langData.base.appframe.common.saveFailed)
        props.handleFold()
      }
    }
  )
}
const handleDel = (k) => {
  layouts.value = layouts.value.map((item) =>
    k !== item.boardKey ? item : { ...item, isUsed: 'N' }
  )
}
const handleCancel = () => {
  layouts.value = props.dataSource
  props.handleFold()
}
const handleReset = () => {
  _this.$rest.get(`/common/dashboard/reset/${_this.$cache.getUser().id}`).then((data) => {
    layouts.value = data.map((item) => ({
      ...item,
      i: item.boardKey,
      x: item.axisX || 0,
      y: item.axisY || 0,
      w: item.sizeW || 1,
      h: item.sizeH || 1
    }))
  })
}
const generateMenu = () => {
  return layouts.value
    .filter((fit) => fit.isUsed === 'N')
    .map((item) => (
          <div
              key={item.boardKey}
              draggable={true}
              unselectable="on"
              onDrag={drag}
              onDragstart={() => {
                dragItem = item
              }}
              onDragend={dragEnd}
              class="ro-template-board-header-widgets-item"
          >
            <Icon type={item.style || 'appstore-o'} />
            <span>{item.name}</span>
          </div>
    ))
}
const drag = function (e) {
  const parentRect = document.getElementById('content').getBoundingClientRect();
  let mouseInGrid = false;
  if (((mouseXY.x > parentRect.left) && (mouseXY.x < parentRect.right)) && ((mouseXY.y > parentRect.top) && (mouseXY.y < parentRect.bottom))) {
    mouseInGrid = true;
  }
  if (mouseInGrid === true && (showLayouts.value.findIndex(item => item.i === 'drop')) === -1) {
    showLayouts.value.push({
      x: (showLayouts.value.length * 2) % colNum,
      y: showLayouts.value.length + colNum, // puts it at the bottom
      w: 1,
      h: 1,
      i: 'drop',
    });
  }
  _this.$nextTick(() => {
    const index = showLayouts.value.findIndex(item => item.i === 'drop');
    if (index !== -1) {
      const el = gridItem.value[index]
      el.dragging = {"top": mouseXY.y - parentRect.top, "left": mouseXY.x - parentRect.left};
      const newPos = el.calcXY(mouseXY.y - parentRect.top, mouseXY.x - parentRect.left);

      if (mouseInGrid === true) {
        gridlayout.value.dragEvent('dragstart', 'drop', newPos.x, newPos.y, 1, 1);
        DragPos.i = String(index);
        DragPos.x = showLayouts.value[index].x;
        DragPos.y = showLayouts.value[index].y;
      }
      if (mouseInGrid === false) {
        gridlayout.value.dragEvent('dragend', 'drop', newPos.x, newPos.y, 1, 1);
        showLayouts.value = showLayouts.value.filter(obj => obj.i !== 'drop');
      }
    }
  })
}

const dragEnd = (e) => {
  const parentRect = document.getElementById('content').getBoundingClientRect();
  let mouseInGrid = false;
  if (((mouseXY.x > parentRect.left) && (mouseXY.x < parentRect.right)) && ((mouseXY.y > parentRect.top) && (mouseXY.y < parentRect.bottom))) {
    mouseInGrid = true;
  }
  if (mouseInGrid === true) {
    gridlayout.value.dragEvent('dragend', 'drop', DragPos.x, DragPos.y, 1, 1);
    showLayouts.value = showLayouts.value.filter(obj => obj.i !== 'drop');
    showLayouts.value.push({
      ...dragItem,
      isUsed: 'Y',
      x: DragPos.x,
      y: DragPos.y,
    });
    layouts.value.find(item => item.boardKey === dragItem.boardKey).isUsed = 'Y'
    dragItem = {}
  }
}

const generateDOM = (item) => {
  return (
    <div
      key={item.boardKey}
      class={`${_prefix}-template-board-body-implwidget-${item.boardKey}`}
    >
      <div
        class={`${_prefix}-template-board-body-implwidget-spin`}
        style={{
          display: props.fold ? "none" : "block",
          zIndex: props.fold ? "0" : "500",
        }}
      />
      <EmbedBlock
        url={item.uri}
      />
      <Icon
        class={`ro-template-board-body-implwidget-del${!props.fold}`}
        type="Icon-Form-Add-Delete-Nomal"
        onClick={() => handleDel(item.boardKey)}
      />
    </div>
  );
};

const render = () => {
  return (
      <div class="ro-template-board">
        <FoldFlip
            fold={props.fold}
            number={60}
        >
          <div class="ro-template-board-header">
            <ScrollBySense
                styls={{ width: 'calc(100% - 130px)' }}
            >
              {generateMenu()}
            </ScrollBySense>
            <div style={{ display: 'flex', width: '130px' }}>
              <Button
                  onClick={handleConfirm}
                  type="primary"
                  size="small"
                  style={{ marginLeft: '-6px', transform: 'scale(.82)' }}
              >
                保存
              </Button>
              <Button
                  onClick={handleCancel}
                  style={{ marginLeft: '-6px', transform: 'scale(.82)' }}
                  size="small"
              >
                取消
              </Button>
              <Button
                  type="danger"
                  onClick={handleReset}
                  style={{ marginLeft: '-6px', transform: 'scale(.82)' }}
                  size="small"
              >
                重置
              </Button>
            </div>
          </div>
        </FoldFlip>
        <div
            ref={gridBoardRef}
            class="ro-template-board-body"
            id="content"
            style={{
              width: '100%',
              height: props.fold ? '100%' : 'calc(100% - 60px)'
            }}
        >
          <GridLayout
            ref={gridlayout}
            layout={showLayouts.value}
            cols={{ lg: 4, md: 4, sm: 4, xs: 4, xxs: 2 }}
            colNum={colNum}
            row-height={32}
            is-draggable={!props.fold}
            is-resizable={!props.fold}
            is-mirrored={false}
            vertical-compact={true}
            margin={[10, 10]}
            use-css-transforms={true}
          >
            {showLayouts.value.map((item, index) => (
              <GridItem
                ref={instance => gridItem.value[index] = instance}
                x={item.x}
                y={item.y}
                w={item.w}
                h={item.h}
                i={item.i}
                key={item.boardKey}
                style={{height: '100%'}}
                className={`ro-template-board-body-implwidget-${item.boardKey}`}
              >
                { item.i === 'drop' ? <div></div> : generateDOM(item) }
              </GridItem>
            ))}
          </GridLayout>
        </div>
      </div>
  )
}
</script>
<style lang="less">
@import "./index.less";
</style>
