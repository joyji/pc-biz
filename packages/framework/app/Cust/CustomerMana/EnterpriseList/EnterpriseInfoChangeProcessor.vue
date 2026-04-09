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

const save = () => {
    const enterpriseInfoChangeComponent = _this.processor.getSubRegionComponent("EnterpriseInfoChange")
    enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.save((err, value) => {
        if (!err) {
            const enterpriseInfoCompareComponent = _this.processor.getSubRegionComponent("EnterpriseInfoCompareComponent");
            enterpriseInfoCompareComponent && enterpriseInfoCompareComponent.refresh && enterpriseInfoCompareComponent.refresh()
        }
    })
}

const tempSave = () => {
    const enterpriseInfoChangeComponent = _this.processor.getSubRegionComponent("EnterpriseInfoChange")
    enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.tempSave((err) => {
        if (!err) {
            const enterpriseInfoCompareComponent = _this.processor.getSubRegionComponent("EnterpriseInfoCompareComponent");
            enterpriseInfoCompareComponent && enterpriseInfoCompareComponent.refresh && enterpriseInfoCompareComponent.refresh()
        }
    })
}

const firstCommit = (param) => {
    const enterpriseInfoChangeComponent = _this.processor.getSubRegionComponent("EnterpriseInfoChange")
        if(enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.getData()){
                const data = enterpriseInfoChangeComponent.getData();
                var obj = JSON.parse(data.originData)
            // 客户名称custName  纳税人类别 taxQualification 开户行 openingBank 银行账号 bankAccountNo 开票地址 invoiceAddress 开票电话 invoiceTelephone
            if(data.custName !== obj.custName 
                || data.taxQualification !== obj.taxQualification
                || data.openingBank !== obj.openingBank
                || data.bankAccountNo !== obj.bankAccountNo
                || data.invoiceAddress !== obj.invoiceAddress
                || data.invoiceTelephone !== obj.invoiceTelephone
            ){
                enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.save((err,value) => {
                    if (err) {
                        _this.$Message.error("信息录入不完整或录入错误，请确认。");
                    } else {
                        const paramsObj = {
                            params: _this.processor.getSubRegionComponent("EnterpriseInfoChange").getData(),
                            code: 'EnterpriseInfoChangeDetector',
                            detcFilter: (detcList) => deteFilter(detcList, param.record.taskDefKey|| param.workflowTask.taskDefKey),
                        };
                        // 调用风险探测参数超长，后端进行查表
                        paramsObj.params.originData = null
                        paramsObj.params.remark = null
                        const detectorModal = _this.processor.openDetector(paramsObj, (res) => {
                            console.log(res, "");
                            TaskResolve.commit(param)
                            detectorModal.close()
                        }, () => {
                            enterpriseInfoChangeComponent && enterpriseInfoChangeComponent.refresh && enterpriseInfoChangeComponent.refresh()
                        });
                    }
                })
     
            }else{
                _this.$Message.error("本次客户信息未修改，无需发起修改流程。");
            }

        }
    


}

const approveSubmit = (param) => {
    const paramsObj = {
        params: _this.processor.getSubRegionComponent("EnterpriseInfoChange").getData(),
        code: 'EnterpriseInfoChangeDetector',
        detcFilter: (detcList) => deteFilter(detcList, param.record.taskDefKey),
    };
    // 调用风险探测参数超长，后端进行查表
    paramsObj.params.originData = null
    paramsObj.params.remark = null
    const detectorModal = _this.processor.openDetector(paramsObj, (res) => {
        TaskResolve.commit(param)
        detectorModal.close()
    });
}

const deteFilter = (deteList, taskDefKey) => {
    if (taskDefKey === "_task_key_001") {
        return deteList;
    } else {
        return deteList.filter(item => item.itemCode === 'EnterpriseInfoChange4');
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

defineExpose({save, firstCommit, approveSubmit, tempSave})

</script>
<style lang='less'></style>