<template>
    <component :is='render'></component>
</template>

<script lang='jsx' setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';

import {Detector} from "@amix/components"
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});

onMounted(() => {
});

const ready = (processor) => {
    _this.processor = processor;
}

const saveBasicInfo = (processor, param) => {
    const custPhoneChangeBasicInfo = processor.getSubRegionComponent("CustPhoneChangeBasicInfo");
    if (custPhoneChangeBasicInfo) {
        custPhoneChangeBasicInfo.handleSave();
    }
}

const firstCommit = (param) => {

    const custPhoneChangeBasicInfo = _this.processor.getSubRegionComponent("CustPhoneChangeBasicInfo");
    if (custPhoneChangeBasicInfo) {
        custPhoneChangeBasicInfo.handleSave((err,value) => {
            if (!err) {
                const basicData = custPhoneChangeBasicInfo.getBasicData();
                const contractList = custPhoneChangeBasicInfo.getContractList();
                const paramsObj = {
                    params: {
                        ...basicData,
                        'contractDocumentId': contractList && contractList.length >0 ? contractList[0]?.contractDocumentId: null
                    },
                    code: 'PhoneChangeDetector',
                };
                const detectorModal = _this.processor.openDetector(paramsObj, (res) => {
                    TaskResolve.commit(param)
                    detectorModal.close()
                });
            }
        });
    }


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

defineExpose({saveBasicInfo, firstCommit})

</script>
<style lang='less'></style>