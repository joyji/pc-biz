<template>
    <div :class="getClassName(state.data.active)" v-if="hasData">
        <div class="top"><img class="typeIco" :src="getIconByType(state.data.typeName || '')" /> {{
            state.data.typeName || '' }}{{ state.data.userName ? '(' + state.data.userName + ')' : '' }}</div>
        <div class="bottom">
            <div class="range">{{ state.data.range || '-' }}</div>
            <div class="dateRange">{{ state.data.rangeDate || '-' }}</div>
        </div>
    </div>
</template>
<script setup>
import { reactive } from 'vue';
import AIIcon from '../style/ai_ico.png';
import CustIcon from '../style/custservice_ico.png';
import OtherSysIcon from '../style/othersys_ico.png';


const attrs = useAttrs()

const state = reactive({ data: {} });
const hasData = ref(false);

const getClassName = (active) => {
    active = parseInt(active);
    let cssClass = '';
    switch (active) {
        case 1://进行中
            cssClass = 'inProgress';
            break;
        case 2://已完成
            cssClass = 'completed';
            break;
        case 3://未开始
            cssClass = 'notStarted';
            break;
        default:
            cssClass = 'notStarted';
            break;
    }
    return `nodeBox ${cssClass}`;
}


//根据不同催收类型，展示不同的左角图标
const getIconByType = (typeName) => {
    let imgUrl = "";
    if (typeName.indexOf('AI') > -1) {
        imgUrl = AIIcon;
    } else if (typeName.indexOf('客服') > -1) {
        imgUrl = CustIcon;
    } else if (typeName.indexOf('催收公司') > -1) {
        imgUrl = OtherSysIcon;
    } else {
        imgUrl = OtherSysIcon;
    }
    return imgUrl;
}

onMounted(() => {
    state.data = attrs.node.data;//获取初始化值
    hasData.value = true;
})


</script>
<style lang="less" scoped>
.nodeBox {
    width: 188px;
    height: fit-content;
    padding-bottom: 4px;
    background: #fff;
    border-radius: 6px;
    border: 1px solid #A5ABB4;
    box-shadow: 0 2px 20px 0 rgba(134, 144, 156, 0.50) !important;

    .top {
        padding: 10px 0px 10px 10px;
        font-size: 13px;
        font-weight: bold;
        color: #fff;
        background: #A5ABB4;
        display: flex;
        align-items: center;

        .typeIco {
            width: 14px;
            height: 14px;
            margin-right: 4px;
        }
    }

    .bottom {
        background: #fff;
        padding: 16px 0 16px 12px;

        .range {
            font-size: 13px;
            color: #1D2129;
            letter-spacing: 0;
            font-weight: bold;
            line-height: 19px;
        }

        .dateRange {
            font-size: 13px;
            color: #86909C;
            letter-spacing: 0;
            line-height: 17px;
            padding-top: 5px;
        }
    }
}

.nodeBox.inProgress {

    border: 1px solid #4080FF !important;
    box-shadow: 0 2px 20px 0 rgba(148, 191, 255, 0.50) !important;

    .top {
        background: #0F56D5 !important;
    }
}

.nodeBox.notStarted {

    border: 1px solid #C9CDD4 !important;
    box-shadow: 0 2px 20px 0 rgba(134, 144, 156, 0.50) !important;

    .top {
        background: #C9CDD4 !important;
    }
}

.nodeBox.completed {
    border: 1px solid #959EAC !important;
    box-shadow: 0 2px 20px 0 rgba(78, 89, 105, 0.20) !important;

    .top {
        background: #959EAC !important;
    }
}
</style>