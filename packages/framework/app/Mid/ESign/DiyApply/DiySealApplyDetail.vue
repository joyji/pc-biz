<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>
import useBase from "@/hooks/useBase";
import { DetailInfo} from "@amix/components";

const props = defineProps(["params", "diyApplyId", 'refresh', 'sealId', 'background']);

let _this = getCurrentInstance().proxy;

onMounted(() => {
});

const formReady = (voInfo) => {
    _this.voInfo = voInfo;
    _this.dictItems = _this.voInfo.getDictItems('sealType');
    _this.companyIdDict = _this.voInfo.getDictItems('companyId');
    _this.voInfo.setValue("diyApplyId", props.diyApplyId);
    let companyId = _this.voInfo.getValue('companyId');
    let background = _this.voInfo.getValue('background');
    if (companyId) {
        changeSealType(companyId)
    }
    if (background && background === 'CONTRACT') {
         _this.voInfo.setValueReadonly('companyId', true);
    }
    _this.voInfo.setItemOnChange('companyId', (value, code) => {
        _this.voInfo.setValue('sealType', '');
        let companyNameDict = _this.companyIdDict.filter(item => item.code === value)
        if (companyNameDict && companyNameDict.length > 0) {
            _this.voInfo.setValue('companyName', companyNameDict[0]['name']);
        }
        changeSealType(value)
    })
};
const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
    // 用印数量
    // _this.voInfo.setItemOnChange('quantity', (value) => {
    //     if (value <= 0 || value > 600) {
    //         _this.voInfo.setValue('quantity', 1);
    //     }
    // })
};
const getData = () => {
    _this.voInfo.getData();
}


const changeSealType = (value) => {
  _this.voInfo.setItemDict('sealType',()=>{
    return _this.dictItems.filter(item => item.summary.split(',').includes(value));
  })
}

const save = () => {
    return new Promise((resolve, reject) => {
        _this.voInfo.saveData().then(res => {
            resolve && resolve(res);
        }).catch(e => {
            reject && reject(e);
        });
    });
}

const render = () => {
    return (
        <DetailInfo
            dataFormId= "esign-DiySealApplyDetail"
            formReady = { formReady }
            dataReady = { dataReady }
            params = {{ sealId: props.sealId, diyApplyId: props.diyApplyId }}
            contextPath = { 'mid'}
        />
    );
  };
defineExpose({
    save,
    getData,
})
</script>