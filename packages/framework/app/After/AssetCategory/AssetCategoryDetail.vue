<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>
import { reactive } from "vue";
import AssetCategoryDetailBaseInfo from './AssetCategoryDetailBaseInfo';
import PreFiveClassStatisticsList from './PreFiveClassStatisticsList';
import PreManageClassStatisticsList from './PreManageClassStatisticsList';
import AssetCategoryDetailList from './AssetCategoryDetailList';

const _this = getCurrentInstance().proxy;

const props = defineProps(["data", "param", 'readOnly']);

const preFiveRef = ref();

const preManageRef = ref();

const baseInfoRef = ref();

const render = () => {
    return (
        <div>
            <Fieldset legend={"基本信息"} showArrow={true}>
                <AssetCategoryDetailBaseInfo param={{ applyId: props.param.applyId }} ref={baseInfoRef} />
            </Fieldset>
            <Fieldset legend={"上期五级分类情况统计"} showArrow={true}>
                <PreFiveClassStatisticsList ref={preFiveRef} param={{ applyId: props.param.applyId }} />
            </Fieldset>
            <Fieldset legend={"上期管理分类情况统计"} showArrow={true}>
                <PreManageClassStatisticsList ref={preManageRef} param={{ applyId: props.param.applyId }} />
            </Fieldset>
            <Fieldset legend={"分类详情"} showArrow={true}>
                <AssetCategoryDetailList param={{ applyId: props.param.applyId }}
                    taskKey={_this.param.workflowTask.taskDefKey}
                    createdBy={_this.param.workflowTask.createdBy}
                    preFiveRef={preFiveRef} preManageRef={preManageRef} baseInfoRef={baseInfoRef}
                    readOnly={props.readOnly} />
            </Fieldset>
        </div>
    );
};
defineExpose({
});
</script>