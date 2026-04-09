<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import { Tooltip } from 'ant-design-vue';
import { onBeforeUnmount, onMounted } from 'vue';

const COMPONENT_NAME = 'RoAssistTooltip'
defineOptions({
  name: COMPONENT_NAME,
})

const _this = getCurrentInstance().proxy;
const props = defineProps({
    //标题
    title: {
        type: [String, Number],
        default: ''
    },
    //过滤a标签，
    filterA:{
        type:Boolean,
        default:false,
    },style:{
        type:Object,
        default:{}
    }
})
const slotRef = ref()
const insThis = {}
const state = reactive({
    isShowTooltip: false
})
let showTooltip = ()=>{
    let dom = slotRef.value
    if(dom){
        insThis.observer = new IntersectionObserver((entries)=>{
            entries.forEach(entry=>{
                if(entry.isIntersecting){
                    state.isShowTooltip = entry.target.scrollWidth - entry.target.clientWidth
                }
            })
        })
        insThis.observer.observe(dom)
    }
}
onMounted(()=>{
    showTooltip()
    window.addEventListener("resize",showTooltip)
})
onBeforeUnmount(()=>{
    if(insThis.observer){
        insThis.observer.disconnect()
    }
    window.removeEventListener("resize",showTooltip)
    slotRef.value=null;
})
const render = () => {
   if(state.isShowTooltip){
    return (
        <Tooltip title={<span style={{wordBreak:'break-all'}}>{props.title}</span>} >
            <div class={'ro-assisttooltip'} style={props.style}>{_this.$slots.default && _this.$slots.default()}</div>
         </Tooltip>

        );
   }else{
    return (
            <div ref={slotRef} class={'ro-assisttooltip'} style={props.style}>{_this.$slots.default && _this.$slots.default()}</div>
        );
   }
}
</script>
<style lang="less">
.ro-assisttooltip{
    overflow: hidden;
    word-break: break-all;
    text-overflow: ellipsis;
}
</style>
