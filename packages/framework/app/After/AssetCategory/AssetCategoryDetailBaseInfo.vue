<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);

const formReady = async (voInfo) => {
    _this.voInfo = voInfo;
};

const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
    let runFlag = _this.voInfo.getValue('runFlag');
    if (runFlag === '2') {
        let runMsg = _this.voInfo.getValue('runMsg');
        if (runMsg && runMsg.length > 0) {
            _this.voInfo.setItemTips('applyStatus', _this.voInfo.getValue('runMsg'));
            _this.voInfo.setValue("applyStatus", '跑批错误');
        } else {
            _this.voInfo.setValue("applyStatus", '跑批中');
        }
    }
};

const render = () => {
    return (
        <DetailInfo
            dataFormId="assetcategory-AssetCategoryDetailBaseInfo"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
            params={{ applyId: props.param.applyId }}
        />
    );
};

defineExpose({
    _this
});
</script>