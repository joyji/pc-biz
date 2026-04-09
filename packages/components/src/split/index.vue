<template>
    <component :is="renderSplit"></component>
    <!-- <slot></slot> -->
</template>
<script setup lang="jsx">
import { Card } from 'ant-design-vue';
import { onMounted, reactive } from 'vue';

const COMPONENT_NAME = 'RoSplit'
defineOptions({
  name: COMPONENT_NAME
})

const props = defineProps({
    //卡片标题
    cardTitle:{
        type: [Array, String]
    },
    //卡片边框
    bordered: {
        type:[Array, Boolean]
    },
    isSingle: {
        type:Boolean
    },
    //高度
    height: {
        type:String
    },
    //默认左侧宽度
    defaultWidth:{
        type: [String, Number]
    },
    //默认右侧宽度
    defaultSplitWidth: {
        type:String
    },
})

const state = reactive({
    leftWidth: props.defaultWidth || '48%',
    rightWidth: props.defaultSplitWidth || '50%',
    flag: false
})
const _this = getCurrentInstance().proxy
const domRef = ref(null)
let firstX, lastX;

const onMouseDown = (e) => {
    e.stopPropagation();
    firstX = e.clientX;
    state.flag = true;
};
const onMouseMove = (e) => {
    e.stopPropagation();
    const cW = domRef.value.offsetWidth;
    if (state.flag && !lastX) {
        const lw = typeof (state.leftWidth) === 'number'
            ?
            state.leftWidth + e.clientX - firstX
            :
            cW * parseFloat(state.leftWidth) * 0.01 + e.clientX - firstX;
        state.leftWidth = lw;
        state.rightWidth = cW - lw - cW * 0.02
    }
    firstX = e.clientX;
};
const onMouseUp = (e) => {
    e.stopPropagation();
    lastX = e.clientX;
    const cW = domRef.value.offsetWidth;
    const lw = typeof (state.leftWidth) === 'number'
        ?
        state.leftWidth + e.clientX - firstX
        :
        cW * parseFloat(state.leftWidth) * 0.01 + e.clientX - firstX;
    state.leftWidth = lw;
    state.rightWidth = cW - lw - cW * 0.02;
    state.flag = false
    lastX = undefined;
};

const handleDrag = (e) => {
    e.preventDefault()
    state.flag = false
}
onMounted(() => {
    document.body.addEventListener('mouseup', (e) => {
        state.flag = false
    })
})

const renderSplit = () => {
    const children = _this.$slots.default();
    const splitStatus = Array.isArray(children) && children.every(c => !!c)
    return (
        <div
            ref={domRef}
            id="split-content"
            onMousemove={onMouseMove}
            onMouseup={onMouseUp}
            style={{ height: '100%' }}
        >
            <Card
                title={Array.isArray(props.cardTitle) && props.cardTitle[0] || props.cardTitle || 'card name'}
                bordered={props.isSingle ? props.bordered : (Array.isArray(props.bordered) && props.bordered[0] || false)}
                class="split-content-leftCard"
                style={splitStatus ? { width: typeof state.leftWidth === 'number' ? `${state.leftWidth}px`: state.leftWidth } : { width: '100%' }}
            >
                {Array.isArray(children) && children[0] || children}
            </Card>
            {splitStatus && children.length > 1 ?
                <div
                    class="split-content-line"
                    onMousedown={onMouseDown}
                    onDragstart={handleDrag}
                    onDragend={handleDrag}
                >
                    <div class="splitLine">
                      <div class="line"/>
                    </div>
                    <div class="dragWrapper">
                        <div class="dragD"/>
                        <div class="dragD"/>
                        <div class="dragD"/>
                        <div class="dragD"/>
                        <div class="dragD"/>
                        <div class="dragD"/>
                        <div class="dragD"/>
                    </div>
                    <div class="splitLine" style={{ marginTop: '58%' }}>
                      <div class="line"/>
                    </div>
                </div>
                : null
            }
            {
                splitStatus && children.length > 1 ?
                    <Card
                        title={Array.isArray(props.cardTitle) && props.cardTitle[1] || 'card name2'}
                        bordered={props.isSingle ? props.bordered : (Array.isArray(props.bordered) && props.bordered[1] || false)}
                        style={{ width: typeof state.rightWidth === 'number' ? `${state.rightWidth}px` : state.rightWidth,
                                float: 'left', minWidth: '0%', maxWidth: '98%', height: props.height }}
                    >
                        {children[1]}
                    </Card>
                    : null}
        </div>
    );
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
