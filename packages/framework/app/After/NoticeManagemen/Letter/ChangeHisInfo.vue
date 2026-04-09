<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Message } from "@amix/components/src/index";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);

const formReady = async (voInfo) => {
    _this.voInfo = voInfo;
};

const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
    const sendCode = [];
    props.param.forEach(element => {
        sendCode.push(element.sendCode);
    });
    _this.voInfo.setValue('sendCode', sendCode.join(', '));
};

// 保存
const saveData = (callback) => {
    _this.voInfo.validate(error => {
        if (!error) {
            const basicInfoIdList = [];
            props.param.forEach(element => {
                basicInfoIdList.push(element.id);
            });
            _this.$rest.post('/letters/sendResultChange', {
                basicInfoIdList,
                reason: _this.voInfo.getValue('changeReason')
            }, null, 'after').then(res => {
                if (res) {
                    Message.success('操作成功');
                    callback && callback(false)
                } else {
                    callback && callback(true)
                }
            }).catch(error => {
                callback && callback(true)
                console.log(error);
            })
        }
    });
}

const render = () => {
    return (
        <DetailInfo
            dataFormId="letters-ChangeHisInfo"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
        />
    );
};

defineExpose({
    saveData
})
</script>