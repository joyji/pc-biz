<template>
    <component :is="_render" />
</template>
<script setup lang="jsx">
import { Card, Skeleton } from 'ant-design-vue';
import { nextTick, onMounted, onUnmounted, reactive, watch } from 'vue';

const COMPONENT_NAME = 'RoCard'
defineOptions({
  name: COMPONENT_NAME,
})

const { _prefix } = inject('GLOBAL_CONFIG', {})

const _this = getCurrentInstance().proxy;
const _initTabList = (tabList = []) => {
    if (tabList.length) {
        return tabList.map(tab => {
            return tab = {
                ...tab,
                tab: <div class={tab.require ? `${_prefix}-collapsecard-container-title-require` : ''}>{tab.tab}</div>
            }
        })
    }
}
const props = defineProps({
    //标题
    legend: {
        type:String
    },
    //标题样式是否存在
    titleRequire: {
        type:Boolean
    },
    //页签标题列表
    tabList: {
        type: Array,
        default: () => []
    },
    //卡片是否存在折叠功能
    showArrow: {
        type: Boolean,
        default: true
    },
    //卡片效果是否使用
    noCard: {
        type:Boolean
    },
    //卡片高度是否根据屏幕变化
    cardHeightScreen: {
        type:Boolean
    },
    //当前激活页签的key
    activeTabKey: {
        type:String
    },
    //默认展示页签的key
    defaultActiveTabKey:{
        type:String
    },
    //是否展开面板
    expanded: {
        type:Boolean
    },
    //自定义样式
    style: {
        type:Object
    },
    //页签切换的回调
    onTabChange: {
        type:Function
    },
    tips:{
        type:String
    }
})
const state = reactive({
    activeTabKey: props.activeTabKey || props.defaultActiveTabKey || props.tabList?.[0]?.key || '',
    expanded: props.expanded || true,
    loading: false,
    headerComponents: [],
    cardHeight: '',
    tabListD: _initTabList(props.tabList)
})
let cardRef = ref(null)

onUnmounted(() => {
  Object.keys(state).map(i=>{
    state[i] = null;
  })
  cardRef = null;
})
onMounted(() => {
    if (!props.expanded) {
        const collapseCardBodyDom = cardRef.value.querySelector('.ant-card-body');
        // $(collapseCardBodyDom).hide();
        collapseCardBodyDom.style.display = 'none';
    }
    if (props.cardHeightScreen) {
        cardHeightChange();
        window.addEventListener("resize", debounce(cardHeightChange, 150));
    }
})
const cardHeightChange = () => {
    const containerHeight = props.legend ? document.body.clientHeight - 109 - 54 : document.body.clientHeight - 109;
    const cardChildrenHeight = cardRef.value?.querySelector('.ant-card-body')?.children[0].clientHeight

    if (containerHeight !== state.cardHeight) {
        state.cardHeight = containerHeight < cardChildrenHeight ? cardChildrenHeight : containerHeight + "px"
    }
}

const debounce = (fn, delay) => {
    let timer = null;
    return function () {
        let context = this, args = arguments;
        timer && clearTimeout(timer);
        timer = setTimeout(() => {
            fn.apply(context, args);
        }, delay);
    };
};
watch(() => props.activeTabKey, (newKey, oldKey) => {
    state.activeTabKey = newKey
})
watch(() => props.expanded, (expanded) => {
    state.expanded = expanded;
    nextTick(() => {
        const collapseCardBodyDom = cardRef.value.querySelector('.ant-card-body');
        if (state.expanded) {
            // $(collapseCardBodyDom).slideDown();
            collapseCardBodyDom.style.display = 'block';
            collapseCardBodyDom.style.height = 'auto';
            const height = collapseCardBodyDom.clientHeight + 'px';
            collapseCardBodyDom.style.height = '0';
            collapseCardBodyDom.style.transition = 'height 0.3s ease-out';
            setTimeout(() => {
                collapseCardBodyDom.style.height = height;
            }, 0);
        } else {
            // $(collapseCardBodyDom).slideUp();
            collapseCardBodyDom.style.maxHeight = collapseCardBodyDom.scrollHeight + 'px';
            collapseCardBodyDom.style.overflow = 'hidden';
            setTimeout(() => {
                collapseCardBodyDom.style.maxHeight = '0';
            }, 0);
            setTimeout(() => {
                collapseCardBodyDom.style.display = 'none';
           }, 300);
        }
    })
})
watch(() => props.tabList, (tabList) => {
    state.tabListD = _initTabList(tabList)
})
onBeforeUnmount(() => {
    props.cardHeightScreen && window.removeEventListener("resize", cardHeightChange)
})
const onTabChange = (key) => {
    state.activeTabKey = key
    nextTick(() => {
        props.onTabChange && props.onTabChange(key);
    })
}
const _iconClick = () => {
    state.expanded = !state.expanded;
    nextTick(() => {
        const collapseCardBodyDom = cardRef.value.querySelector('.ant-card-body');
        if (state.expanded) {
            // $(collapseCardBodyDom).slideDown();
            collapseCardBodyDom.style.display = 'block';
            collapseCardBodyDom.style.height = 'auto';
            const height = collapseCardBodyDom.clientHeight + 'px';
            collapseCardBodyDom.style.height = '0';
            collapseCardBodyDom.style.transition = 'height 0.3s ease-out';
            let timer = setTimeout(() => {
                collapseCardBodyDom.style.height = height;
                timer = undefined
            }, 0);
        } else {
            // $(collapseCardBodyDom).slideUp();
            collapseCardBodyDom.style.height = collapseCardBodyDom.clientHeight + 'px';
            collapseCardBodyDom.style.overflow = 'hidden';
            let timer1 = setTimeout(() => {
                collapseCardBodyDom.style.height = '0';
                timer1 = undefined
            }, 0);
            let timer2 = setTimeout(() => {
                collapseCardBodyDom.style.display = 'none';
                timer2 = undefined
            }, 300);
        }
    })
}
// const _renderBtnContainer = () => {
//     const { headerComponents } = this.state;
//     const { enableButtonBar } = this.props;
//     if (!enableButtonBar) return null;
//     return headerComponents.map((item) =>
//         React.cloneElement(item));
// };

const renderBody = (legend, tabList) => {
    if (legend && !tabList) {
        return _this.$slots.default
    } else if (tabList) {
        // return tabList.map(tab => React.createElement('div', { key: tab.key, style: { display: tab.key === activeTabKey ? '' : 'none' } }, tab.content))
        return tabList.map(tab => <div key={tab.key} style={{ display: tab.key === state.activeTabKey ? '' : 'none' }}>
            {tab.content}
        </div>);
    } else if (!legend && !tabList) {
        return _this.$slots.default
    }
}
const _render = () => {
    const reg = /[^:]*:([^:]*)/;
    const tempType = state.expanded ? 'gy-fold' : 'gy-fold-away';
    if (props.noCard) {
        return <div>{_this.$slots.default}</div>
    }
    let currentTitle = props.legend && <div class={props.titleRequire ? `${_prefix}-card-container-title-require ${_prefix}-card-container-title` : `${_prefix}-card-container-title`}>
        <span class={`${_prefix}-card-container-title-legend`}>{props.legend?.replace?.(reg, "$1")}</span>
        <span class={`${_prefix}-card-container-title-tips`}>{ }</span>
        {/* <div class={`${_prefix}-collapsecard-container-legend-refresh`}><Icon type={'reload'} onClick={this._refresh} /></div> */}
    </div>
    let extra;
    let tabBarExtraContent;
    if (props.legend) {
        extra = <div>
            <div class={`${_prefix}-card-container-legend-line`}></div>
            <div style={{ display: props.showArrow ? '' : 'none' }}><Icon type={tempType} class={`${_prefix}-card-container-legend-icon`} onClick={_iconClick} /></div>
        </div>
    } else if (props.tabList.length) {
        tabBarExtraContent = {
            right: <div class={`${_prefix}-card-container-legend-tips`}>
                <div class={`${_prefix}-collapsecard-container-legend-refresh`}><Icon type={'reload'} onClick={this._refresh} /></div>
            </div>
        }
    }
    return (<div class={`${_prefix}-card-container`} ref={cardRef} style={{ ...props.style }}>
        <Card
            title={props.legend && currentTitle}
            bordered={false}
            tabList={props.tabList.length && state.tabListD}
            activeTabKey={state.activeTabKey}
            extra={extra && h(extra)}
            tabBarExtraContent={tabBarExtraContent}
            onTabChange={onTabChange}
            headStyle={{ display: !props.tabList.length && !props.legend && 'none' }}
            bodyStyle={{ paddingTop: !props.tabList && !props.legend && '0px', height: props.cardHeightScreen && state.cardHeight }}
        >
            <Skeleton loading={state.loading}>
                {/* {renderHeader()} */}
                {renderBody(props.legend, props.tabList.length && state.tabListD)}
            </Skeleton>
        </Card>
    </div>)
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
