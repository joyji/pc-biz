<template>
  <component :is="_renderImageViewer"/>
</template>
<script setup lang="jsx">
import * as rest from '../rest'
import 'viewerjs/dist/viewer.css';
import Viewer from 'viewerjs';
import { nextTick } from 'vue';

const COMPONENT_NAME = 'RoImageViewer'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  //上传的图片集
  images: {
    type: Array,
    default: []
  },
  //图片宽度
  width: {
    type: Number,
    default: 500
  },
  //图片高度
  height: {
    type: Number,
    default: 500
  },
  //组件加载完成回调函数
  didMount:{
    type:Function
  } 
})
_this.containerId = `${_prefix}-${Math.uuid(8)}`
const instanceRef = ref(null);
const viewerRef = ref(null);
const state = reactive({
  pick: props.pick || 0,
  images: props.images || []
})
const generateImageView = () => {
  if (viewerRef.value) {
    viewerRef.value.destroy()
    viewerRef.value = null
  }
  const galley = instanceRef.value
  /* eslint-disable */
  viewerRef.value = new Viewer(galley, {
      fullscreen: false,
      minHeight: props.height,
      minWidth: props.width,
      url: (image) => {
        const index = image.__vnode.key;
        const data = state.images[parseInt(index, 10)];
        return rest.getRequestURL(data.url, data.containSession);
      },
      container: `#${_this.containerId}`,
      navbar: false,
      button: false,
      fullscreen: false,
      backdrop: false,
      view: (e) => {
      state.pick = e.detail.index;
      },
    });
    if(state.images?.length) {
      viewerRef.value.view(state.pick);
      viewerRef.value.show();
    }
  };
const _setImages = (images, index = state.pick) => {
      state.images = images;
      state.pick = index || 0;
  };
onMounted(()=>{
    generateImageView();
    props.didMount && props.didMount({setImages:_setImages});
})


watch(
    ()=>props.images,
    (newImages,oldImages)=>{
     if(newImages!==oldImages){
        _setImages(newImages|| [], props.initialViewIndex);
        nextTick(() => {
          generateImageView()
        })
     }
    }
)

const imgClick = (k) => {
     state.pick = k;
     viewerRef.value.view(state.pick);
  };
const _renderImageViewer=()=> {
    return (
      <div
        class={`${_prefix}-image-viewer-container`}
        style={{width: props.width + 110+'px', height: props.height+'px'}}
      >
        <div
          class={`${_prefix}-image-viewer-container-galley`}
          ref={instanceRef}
          style={{width: 100+'px', height: props.height+'px'}}
        >
          <ul class={`${_prefix}-image-viewer-container-pictures`}>
            {
              state.images.map((i, index) => (
                <li key={index} class={state.pick === index ? `${_prefix}-image-viewer-container-img-active` : ''}>
                  <img
                    key={index}
                    onClick={() => imgClick(index)}
                    src={rest.getRequestURL(i.thumbnailUrl, i.containSession)}
                    alt={i.info}
                  />
                </li>
              ))
            }
          </ul>
        </div>
        <div
          id={_this.containerId}
          class={`${_prefix}-image-viewer-container-header-title-container`}
          style={{width: props.width+'px', height: props.height+'px'}}>
          <div
            class={`viewer-title ${_prefix}-image-viewer-container-header-title`}
          >
            {state.images[state.pick] && state.images[state.pick].title}
          </div>
        </div>
      </div>
    );
  }
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
