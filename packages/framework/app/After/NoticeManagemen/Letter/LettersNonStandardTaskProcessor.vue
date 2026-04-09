<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { detectProcessor } from '../../../../src/pages';

const props = defineProps(["param"])

const _this = getCurrentInstance().proxy;

const state = reactive({});

onMounted(() => {
});

const ready = (processor) => {
    _this.processor = processor;
}

// 保存
const handleSave = (processor, param) => {
    const lettersNonStandardTaskBaseInfo = _this.processor.getSubRegionComponent("LettersNonStandardTaskBaseInfo");
    if (lettersNonStandardTaskBaseInfo) {
        lettersNonStandardTaskBaseInfo.handleSave();
    }
}

// 保存并提交
const handleSaveSubmit = (processor, param) => {
    const lettersNonStandardTaskBaseInfo = _this.processor.getSubRegionComponent("LettersNonStandardTaskBaseInfo");
    if (lettersNonStandardTaskBaseInfo) {
        _this.$rest.get('/letters/getFileCount/' + param.applyId, {}, null, 'after').then(res => {
            if (res) {
                if (res.data > 0) {
                    lettersNonStandardTaskBaseInfo.handleSave(() => {
                        TaskResolve.commit(param);
                    });
                } else {
                    _this.$Message.error('文件不能为空')
                }
            } else {
                _this.$Message.error(res.msg)
            }
        }).catch(error => {
            _this.$Message.success('查询文件数量发送错误')
            // 处理异常
            console.log(error);
        });
    }
}

const buttonClick = (btn, params) => {
    const processor = _this.processor;
    const LettersNonStandardProcessor = {
        handleSave,
        handleSaveSubmit
    }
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
    return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
    handleSave,
    handleSaveSubmit
})
</script>