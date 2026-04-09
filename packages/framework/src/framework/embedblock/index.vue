<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Suspense, onUnmounted} from 'vue'
const props = defineProps({
  ready: Function,
  url: String,
  forceRender: Boolean,
  param: Object,
  header: String,
  showArrow: Boolean,
  readOnly: Boolean,
  getSubRegionComponent: Function,
  addTips:Function,
  setComment:Function,
  getComment:Function,
  isHistTaskPage:Boolean
})

const state = reactive({})



let domInst = ref(null);
let cache = {};
onMounted(() => {
})
onUnmounted(()=>{
  cache = {}
  domInst = undefined
})
const _setRefInstance = (refInstance) => {
  if (refInstance) {
    props.ready && props.ready(refInstance, domInst.value);
  }
};
const _getObject = (obj, fields) => {
  return fields.filter((field) => !!field).reduce((a, b) => {
    const tempB = b.replace(/\W/g, '');
    if (a && a[tempB] && a[tempB].index && fields[fields.length - 1] === b) {
      return a && a[tempB] && a[tempB].index;
    }
    return a && a[tempB];
  }, obj);
};
const getMatchedUrl = (k, url) => {
  const newUrl = url.replace(/.js$|.jsx$/, '');
  return k === url || k === url + '/index' || k === newUrl || k === newUrl + '/index';
};
const _getCom = (url) => {
  url = url.replace(/\r\n/g, "").trim();
  return defineAsyncComponent(() => import(/* @vite-ignore */'../../../app/' + url)
      .catch(() => import(/* @vite-ignore */'../../../appframe/' + url))
      .catch(err => {
        console.log(err);
        throw err;
      })
      .catch(() => import(/* @vite-ignore */'../../framework/Container/NotFound')));
};
const _getPermissionDom = () => {
  const url = props.url;
  const forceRender = props.forceRender || false;

  if (forceRender) {
    const Com = _getCom(url);
    const Comp = <Com ref={_setRefInstance} {...props} />;
    return Comp;
  } else {
    if (!cache[url]) {
      const Com = _getCom(url);
      const Comp = <Com ref={_setRefInstance} {...props} />;
      cache[url] = Comp;
    }
    return cache[url];
  }
};

const render = () => {
  return (
      <div ref={domInst} style={{height: '100%'}}>
        <Suspense>
          {{
            default: () => _getPermissionDom(),
            fallback: () => <Spin spinning={true} style={{width: '100%', height: '100%'}}></Spin>
          }}
        </Suspense>
      </div>
  );
}
</script>
