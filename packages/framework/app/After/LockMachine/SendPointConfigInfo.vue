<template>
    <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


const _this = getCurrentInstance().proxy;

const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
};

const formReady = (voList) => {
    _this.voList = voList;
    _this.voList.setItemTemplate('value', (text) => {
        return <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}><NumberInput value={text} onChange={e => _this.voList.setValue('value', e)} suffix={'天'} />发送授权码</div>
    })
};


const saveData = () => {
    return new Promise((resolve, reject) => {
        _this.voInfo.saveData().then((res) => {
            resolve && resolve(res);
        }).catch((e) => {
            reject && reject(e);
        });
    });
};

const render = () => {
    return (
        <DetailInfo
            dataFormId="lockmachine-SendPointConfigInfo"
            dataReady={dataReady}
            formReady={formReady}
            contextPath="after"
        />
    );
};
defineExpose({
    saveData,
});
</script>