<template>
    <div class="contractLayout">
        <div class="step">
            <div class="sTitle">
                <span class="txt">第一步：选择合同</span>
                <Button type="primary" class="btn" @click="state.refreshTemplateEvent()"
                    v-if="state.withRefreshBtn">刷新</Button>
            </div>

            <div class="content">
                <!-- templatetable：合同模板插槽 -->
                <slot name="templatetable"></slot>
                <!-- uploader：上传文件插槽 -->
                <slot name="uploader"></slot>
            </div>
        </div>
        <div class="step">
            <div class="sTitle">
                <span class="txt">第二步：生成合同</span>
                <Button type="primary" class="btn" @click="state.generateContractEvent()">生成合同</Button>
            </div>

        </div>
        <div class="step">
            <div class="sTitle">
                <span class="txt"> 第三步：确认合同信息</span>
            </div>
            <div class="content">
                <!-- contactlist：合同列表插槽 -->
                <slot name="contactlist"></slot>
            </div>
        </div>
    </div>
</template>
<script setup>
import {onUnmounted} from "vue";

const COMPONENT_NAME = 'RoContractLayout'

defineOptions({
    name: COMPONENT_NAME
})

const props = defineProps({
    //生成合同事件
    generateContractEvent: {
        type: Function
    },
    //刷新合同模板
    refreshTemplateEvent: {
        type: Function
    },
    withRefreshBtn: {
        type: Boolean,
        default: false
    }
})
const state = reactive({
    ...props,
    dateList: [],//合同模板数据
})

onMounted(() => {
    //初始化合同模板
    if (state.getContractList) state.getContractList();
})

onUnmounted(() =>{
  Object.keys(state).map(key => {
    state[key] = null
  })
})


</script>


<style lang='less'>
.contractLayout {
    margin: 14px 0 4px;

    .content {
        padding-top: 10px;
        border-top: 1px solid #E5E6EB;
    }

    .sTitle {
        font-weight: bold;
        display: flex;
        align-items: center;
        margin: 10px 0;

        &:before {
            content: '';
            width: 4px;
            height: 24px;
            display: block;
            background-color: #0E42D2;
            margin-right: 8px;
        }

        .txt {
            margin-right: 12px;
        }

        .btn {
            text-align: center;
        }
    }
}
</style>
