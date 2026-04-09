<template>
    <component :is='render'></component>
</template>

<script lang='jsx' setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

import {Detector} from "@amix/components"


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});

onMounted(() => {
});

const ready = (processor) => {
    _this.processor = processor;
}


const commit = (processor,param) => {
    const enterpriseInfoChangeComponent = processor.getSubRegionComponent("BlackApplyPage")
     enterpriseInfoChangeComponent.save().then(()=>{
            TaskResolve.commit(param);
          
    })
}


const save = (processor,param) => {
    const enterpriseInfoChangeComponent = processor.getSubRegionComponent("BlackApplyPage")
    enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.save()
}

const tempSave = (processor,param) => {
    const enterpriseInfoChangeComponent = processor.getSubRegionComponent("BlackApplyPage")
    enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.tempSave()
}

const buttonClick = (btn, params) => {
    const processor = _this.processor;
    const comment = _this.processor.getComment()
    let param = props.param;
    param = {
        ...param,
        ...params,
        comment,
        flexTabs: _this.$flexTabs,
        openLoading: _this.$openLoading,
        closeLoading: _this.$closeLoading,
        common: _this.processor,
        callBack: () => {
            _this.$flexTabs.close(param.__id);
            param.preId && _this.$refresh(props.param.preId);
        }
    };
    btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
    return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param}/>;
}

defineExpose({save})

</script>
<style lang='less'></style>